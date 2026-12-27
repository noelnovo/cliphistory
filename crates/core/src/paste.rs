//! Auto-paste: replays the paste shortcut into the focused window after a
//! selection is written back to the clipboard.
//!
//! Injection is attempted through, in order:
//!
//! 1. the config's `general.paste_command` expert override,
//! 2. a native paster module (which owns its own key chord),
//! 3. an external tool probed on PATH for the current session.
//!
//! The core stays display-server agnostic: it never knows which keys a
//! module sends.

use crate::constants as c;
use crate::discovery::SessionType;
use anyhow::Result;
use cliphistory_proto::HostToPaster;
use std::process::{Command, Stdio};
use std::sync::mpsc::{Receiver, Sender};
use std::thread;
use std::time::{Duration, Instant};

/// External paste-injection tools and where they work. Probed on PATH in
/// this order within a matching session.
const TOOLS: &[Tool] = &[
    Tool {
        name: "wtype",
        cmd: "wtype -M ctrl -k v -m ctrl",
        sessions: &[SessionType::Wayland],
    },
    // uinput-level injectors work under any display server.
    Tool {
        name: "ydotool",
        cmd: "ydotool key 29:1 47:1 47:0 29:0",
        sessions: ANY_SESSION,
    },
    Tool {
        name: "dotool",
        cmd: "echo 'key ctrl+v' | dotool",
        sessions: ANY_SESSION,
    },
    Tool {
        name: "xdotool",
        cmd: "xdotool key --clearmodifiers ctrl+v",
        sessions: &[SessionType::X11],
    },
];

const ANY_SESSION: &[SessionType] = &[
    SessionType::Wayland,
    SessionType::GnomeWayland,
    SessionType::X11,
    SessionType::Tty,
];

struct Tool {
    name: &'static str,
    cmd: &'static str,
    sessions: &'static [SessionType],
}

fn probe_tool(name: &str) -> bool {
    std::env::var_os("PATH")
        .map(|p| std::env::split_paths(&p).any(|dir| dir.join(name).is_file()))
        .unwrap_or(false)
}

/// Find the first available external tool usable in `session`.
pub fn find_tool(session: SessionType) -> Option<&'static str> {
    TOOLS
        .iter()
        .find(|t| t.sessions.contains(&session) && probe_tool(t.name))
        .map(|t| t.cmd)
}

/// The moment when the target window can read the new clipboard.
pub struct Ready {
    claimed: Receiver<()>,
    since: Instant,
    limit: Duration,
}

impl Ready {
    /// `claimed` fires when the clipboard module owns the selection. Without
    /// that signal the wait ends after `limit_ms`.
    pub fn new(claimed: Receiver<()>, limit_ms: u64) -> Self {
        Self {
            claimed,
            since: Instant::now(),
            limit: Duration::from_millis(limit_ms),
        }
    }

    fn wait(self) {
        if self.claimed.recv_timeout(self.limit).is_err() {
            // Also covers a closed channel, which returns at once.
            thread::sleep(self.limit.saturating_sub(self.since.elapsed()));
        }
        let focus = Duration::from_millis(c::PASTE_FOCUS_MS).min(self.limit);
        thread::sleep(focus.saturating_sub(self.since.elapsed()));
        log::debug!("pasting {:?} after the selection", self.since.elapsed());
    }
}

/// Fire `command` when the clipboard is `ready`. Detached from the caller.
pub fn schedule_command(command: String, ready: Ready) {
    thread::Builder::new()
        .name("auto-paste".into())
        .spawn(move || {
            ready.wait();
            if let Err(e) = run(&command) {
                log::warn!("auto-paste failed: {e:#}");
            } else {
                log::debug!("auto-paste command succeeded");
            }
        })
        .ok();
}

/// Ask the running paster module to replay its paste chord when `ready`.
/// Detached from the caller; failures are logged by the supervisor when the
/// module reports them.
pub fn schedule_module(tx: Sender<HostToPaster>, ready: Ready) {
    thread::Builder::new()
        .name("auto-paste".into())
        .spawn(move || {
            ready.wait();
            match tx.send(HostToPaster::Paste) {
                Ok(()) => log::debug!("paste request sent to paster module"),
                Err(_) => log::warn!("paster module went away before pasting"),
            }
        })
        .ok();
}

fn run(command: &str) -> Result<()> {
    let output = Command::new("sh")
        .arg("-c")
        .arg(command)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .output()?;
    if output.status.success() {
        Ok(())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr);
        anyhow::bail!("exit {}: {stderr:.200}", output.status)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::mpsc::channel;

    #[test]
    fn pastes_as_soon_as_the_clipboard_is_owned() {
        let (tx, rx) = channel();
        let ready = Ready::new(rx, 5_000);
        tx.send(()).unwrap();
        let t = Instant::now();
        ready.wait();
        assert!(t.elapsed() < Duration::from_secs(2));
    }

    #[test]
    fn waits_the_limit_without_a_signal() {
        let (_tx, rx) = channel::<()>();
        let t = Instant::now();
        Ready::new(rx, 40).wait();
        assert!(t.elapsed() >= Duration::from_millis(40));
    }
}
