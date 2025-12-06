import { parseArgs } from "jsr:@std/cli/parse-args";
import { exists } from "jsr:@std/fs/exists";
import { walk } from "jsr:@std/fs/walk";

const { root } = parseArgs(Deno.args, {
  string: ["root"],
});

if (root === undefined) {
  console.error("Please provide a --root argument");
  Deno.exit(1);
}

if (root === "") {
  console.error("The --root argument cannot be empty");
  Deno.exit(1);
}

if (!(await exists(root))) {
  console.error(`The path specified by --root does not exist: ${root}`);
  Deno.exit(1);
}

let count = 0;
let countByExtension: Record<string, number> = {};

for await (const dirEntry of walk(root)) {
  count++;
  if(dirEntry.isFile) {
    const fileExtension = dirEntry.name.split('.').pop();
    if(fileExtension) {
      countByExtension[fileExtension] = (countByExtension[fileExtension] || 0) + 1;
    }
  }
  // Move cursor to start of line and print without newline
  await Deno.stdout.write(
    new TextEncoder().encode(`\rentries read: ${count}`),
  );
}

// print counts by extension
console.log("\nFile counts by extension:");
for (const [extension, extCount] of Object.entries(countByExtension)) {
  console.log(`.${extension}: ${extCount}`);
}

// Print a newline at the end so the prompt doesn't stick to the counter
console.log();

// export function add(a: number, b: number): number {
//   return a + b;
// }

// Learn more at https://docs.deno.com/runtime/manual/examples/module_metadata#concepts
// if (import.meta.main) {
//   console.log("Add 2 + 3 =", add(2, 3));
// }
