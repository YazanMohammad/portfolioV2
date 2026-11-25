// Makes a value for ADMIN_PASSWORD_HASH. Usage: pnpm admin:hash
// The password is read from stdin (hidden when it is a terminal), never from the command line,
// so it does not end up in shell history.
import { hashPassword } from "../password";

const MIN_LENGTH = 12;

function fail(message: string, code = 1): never {
  process.stderr.write(`${message}\n`);
  process.exit(code);
}

// Terminal: raw mode, no echo. Enter ends, Backspace deletes, Ctrl+C or Ctrl+D quits.
function askHidden(prompt: string): Promise<string> {
  const stdin = process.stdin;
  process.stderr.write(prompt);
  return new Promise((resolve) => {
    let value = "";
    const done = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      process.stderr.write("\n");
    };
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\u0003" || ch === "\u0004") {
          done();
          fail("Cancelled.", 130);
        } else if (ch === "\r" || ch === "\n") {
          done();
          resolve(value);
          return;
        } else if (ch === "\u007f" || ch === "\b") {
          value = [...value].slice(0, -1).join("");
        } else if (ch >= " ") {
          value += ch;
        }
      }
    };
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    stdin.on("data", onData);
  });
}

// Piped input (for scripts and tests): first two lines.
async function readPipedLines(): Promise<[string, string]> {
  let text = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) text += chunk;
  const lines = text.split(/\r?\n/);
  return [lines[0] ?? "", lines[1] ?? ""];
}

async function main() {
  let first: string;
  let second: string;
  if (process.stdin.isTTY) {
    first = await askHidden("Password: ");
    second = await askHidden("Again: ");
  } else {
    [first, second] = await readPipedLines();
  }
  if ([...first].length < MIN_LENGTH) fail(`Password must be at least ${MIN_LENGTH} characters.`);
  if (first !== second) fail("The two passwords do not match.");

  const hash = await hashPassword(first);
  process.stdout.write(`${hash}\n`);
  process.stderr.write("Put this value in ADMIN_PASSWORD_HASH in the Netlify env settings and in your local .env.\n");
}

main().catch(() => fail("Could not make the hash."));
