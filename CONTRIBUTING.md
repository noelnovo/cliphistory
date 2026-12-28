# Contributing

Bug reports, fixes, new modules and documentation are all welcome. Your clipboard history can contain
passwords, so check logs and screenshots before you post them. Report security problems
[in private](SECURITY.md).

## How a change gets in

1. **Find or open an issue.** Look through the [open issues](https://github.com/noelnovo/cliphistory/issues) first,
   then [open one](https://github.com/noelnovo/cliphistory/issues/new/choose) if yours is not there. New issues get
   the label `needs triage`.
2. **Wait until it is accepted.** The maintainer reproduces the bug, or agrees on the idea with you in the
   issue. An accepted issue loses `needs triage` and gets
   [`help wanted`](https://github.com/noelnovo/cliphistory/labels/help%20wanted), or
   [`good first issue`](https://github.com/noelnovo/cliphistory/labels/good%20first%20issue) if it is small. Code
   for an issue that is not accepted yet may have to be declined.
3. **Say that you are taking it.** Leave a comment, and the issue is assigned to you, so that two people do
   not do the same work.
4. **Fork the repository and make a branch from `dev`**, with the number of the issue in its name:

   ```sh
   git clone https://github.com/YOUR-USERNAME/cliphistory.git
   cd cliphistory
   git remote add upstream https://github.com/noelnovo/cliphistory.git
   git fetch upstream
   git switch -c 12-short-description upstream/dev
   ```

5. **Make the change**, with a test when you fix a bug or change behaviour, and run the checks below.
6. **Push the branch to your fork** with `git push -u origin HEAD`, and **open a pull request against `dev`**,
   not `main`. Write `Fixes #12` in it: GitHub links the two, and closes the issue after the merge.

Typos, documentation and small, obvious fixes do not need an issue. Start at step 4.

## After you open the pull request

- CI on a pull request from a fork waits until the maintainer approves the run.
- The maintainer reviews every change, and is the only one who can merge and publish releases. Answer
  review comments with new commits on the same branch.
- Keep one pull request to one subject. It is easier to review, and it gets merged sooner.
- You can use AI tools. You must understand and test what you send, and answer the review yourself.

## Checks

These are the same checks that CI runs:

```sh
cargo fmt --all -- --check && \
cargo clippy --workspace --all-targets -- -D warnings && \
cargo test --workspace && \
cargo build --workspace
```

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
