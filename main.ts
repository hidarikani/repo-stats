import { parseArgs } from "@std/cli/parse-args";
import { exists } from "@std/fs/exists";
import { walk } from "@std/fs/walk";

interface FileExtension {
  isHidden: boolean;
  extensions: string[];
}

const parseExtension = (filename: string): FileExtension => {
  const isHidden = filename.startsWith(".");
  if (isHidden) {
    return {
      isHidden,
      extensions: [],
    };
  }

  const parts = filename.split(".");

  if (parts.length === 1) {
    return {
      isHidden,
      extensions: [],
    };
  }

  if (parts.length === 2) {
    return {
      isHidden,
      extensions: [parts[1]],
    };
  }

  if (parts.length > 2) {
    return {
      isHidden,
      extensions: parts.slice(1),
    };
  }

  throw new Error("Unknonw extension caese");
};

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

const byExtension: Map<string | null, number> = new Map();

let fileCount = 0;
let dirCount = 0;

type FSize = {
  path: string;
  size: number;
};

const filzeSizes: FSize[] = [];

for await (const dirEntry of walk(root)) {
  if (dirEntry.isFile) {
    fileCount++;
    const { extensions } = parseExtension(dirEntry.name);

    const fileInfo = await Deno.lstat(dirEntry.path);
    filzeSizes.push({ path: dirEntry.path, size: fileInfo.size });

    if (extensions.length === 0) {
      if (byExtension.has(null)) {
        const currentCount = byExtension.get(null)!;
        byExtension.set(null, currentCount + 1);
      } else {
        byExtension.set(null, 1);
      }
    }

    if (extensions.length === 1) {
      const ext = extensions[0];
      if (byExtension.has(ext)) {
        const currentCount = byExtension.get(ext)!;
        byExtension.set(ext, currentCount + 1);
      } else {
        byExtension.set(ext, 1);
      }
    }

    if (extensions.length > 1) {
      const combinations: string[] = [];

      for (let i = 0; i < extensions.length; i++) {
        const combo = extensions.slice(i).join(".");
        combinations.push(combo);
      }

      for (const combo of combinations) {
        if (byExtension.has(combo)) {
          const currentCount = byExtension.get(combo)!;
          byExtension.set(combo, currentCount + 1);
        } else {
          byExtension.set(combo, 1);
        }
      }
    }
  }

  if (dirEntry.isDirectory) {
    dirCount++;
  }
}

console.log(`files: ${fileCount}`);
console.log(`dirs: ${dirCount}`);

const sortedByValue = new Map(
  [...byExtension.entries()].sort(([, v1], [, v2]) => v1 - v2),
);

for (const [ext, count] of sortedByValue) {
  const extLabel = ext === null ? "[no extension]" : ext;
  console.log(`${extLabel}: ${count}`);
}

const testPatterns = ["test", "spec", "snap"];
const onlyTests = new Map(
  [...byExtension.entries()].filter(([ext]) =>
    ext !== null && testPatterns.some((pattern) => ext.includes(pattern))
  ),
);

console.log("\nTest-related files:");
for (const [ext, count] of onlyTests) {
  console.log(`${ext}: ${count}`);
}

console.log("\nTop 10 file sizes:");
const topSizes = filzeSizes.sort((a, b) => b.size - a.size).slice(0, 10);
for (const fileSize of topSizes) {
  console.log(`${fileSize.path}: ${fileSize.size} bytes`);
}
