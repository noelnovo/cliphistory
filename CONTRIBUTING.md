# Contributing

Bug reports, fixes, new modules and documentation are all welcome.

## Report a bug or suggest something

[Open an issue](https://github.com/noelnovo/cliphistory/issues/new/choose). The form asks for what is
needed to reproduce the problem. Your clipboard history can contain passwords, so check logs and
screenshots before you post them. Report security problems [in private](SECURITY.md).

For a large change, open an issue first, so that we agree on the approach before you write the code.

## Send a change

1. Fork the repository and make a branch from `dev`.
2. Make the change. Add a test when you fix a bug or change behaviour.
3. Run what CI runs:

   ```sh
   cargo fmt --all -- --check && \
   cargo clippy --workspace --all-targets -- -D warnings && \
   cargo test --workspace && \
   cargo build --workspace
   ```

4. Open a pull request against `dev`, not `main`. A merge into `main` publishes a release.

CI on a pull request from a fork waits until the maintainer approves the run. Only the maintainer can merge
and publish releases.

The README explains [how to build, test and run your working tree](README.md#development) without
touching your own history, and [where everything is](README.md#repository-layout).

## Good places to start

- **A module.** A module is one executable in any language that speaks a small JSON protocol. Nothing in
  the core has to change. See the [module development guide](README.md#module-development-guide).
- **A desktop that is not tested yet.** Try cliphistory on it and tell us what happens.
- **Packages** for distributions.
- **The website**, in `site/`: `npm install`, then `npm run dev`.

## What fits

- The core stays small. Code for one display server or one menu belongs in a module.
- No polling: cliphistory uses no CPU while it waits.
- A new dependency needs a reason in the pull request.

Contributions are published under the [MIT licence](LICENSE) of the project.
