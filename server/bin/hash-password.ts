// Makes a value for ADMIN_PASSWORD_HASH. Usage: pnpm admin:hash
// The password is read from stdin (hidden when it is a terminal), never from the command line,
// so it does not end up in shell history.
import { hashPassword } from "../password";
import { askHidden, PromptCancelled } from "../password-prompt";

const MIN_LENGTH = 12;

class UserError extends Error {}

// Piped input (for scripts and tests): first two lines.
async function readPipedLines(): Promise<[string, string]> {
  let text = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) text += chunk;
  const lines = text.split(/\r?\n/);
  return [lines[0] ?? "", lines[1] ?? ""];
}

async function main(): Promise<void> {
  let first: string;
  let second: string;
  if (process.stdin.isTTY) {
    // askHidden puts the terminal mode back on every path before it settles.
    first = await askHidden("Password: ", process.stdin, process.stderr);
    second = await askHidden("Again: ", process.stdin, process.stderr);
  } else {
    [first, second] = await readPipedLines();
  }
  if ([...first].length < MIN_LENGTH) throw new UserError(`Password must be at least ${MIN_LENGTH} characters.`);
  if (first !== second) throw new UserError("The two passwords do not match.");

  const hash = await hashPassword(first);
  process.stdout.write(`${hash}\n`);
  process.stderr.write("Put this value in ADMIN_PASSWORD_HASH in the Netlify env settings and in your local .env.\n");
}

function restoreTerminal(): void {
  try {
    if (process.stdin.isTTY && process.stdin.isRaw) process.stdin.setRawMode(false);
  } catch {
    // ignore
  }
}

main()
  .then(
    () => { process.exitCode = 0; },
    (error: unknown) => {
      if (error instanceof PromptCancelled) {
        process.stderr.write("Cancelled.\n");
        process.exitCode = 130;
      } else if (error instanceof UserError) {
        process.stderr.write(`${error.message}\n`);
        process.exitCode = 1;
      } else {
        process.stderr.write("Could not make the hash.\n");
        process.exitCode = 1;
      }
    },
  )
  // Last safety net on every path: never leave the terminal in raw mode.
  .finally(restoreTerminal);
