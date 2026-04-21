import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const filesToCheck = [
  {
    label: "Kok .env",
    file: path.join(root, ".env"),
    required: [
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "SUPABASE_SERVICE_ROLE_KEY",
      "EXPO_PUBLIC_SUPABASE_URL",
      "EXPO_PUBLIC_SUPABASE_ANON_KEY",
      "EXPO_PUBLIC_PROJECT_SLUG"
    ],
    optional: ["EXPO_PUBLIC_PARENT_EAS_PROJECT_ID", "EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID"]
  },
  {
    label: "Admin web .env.local",
    file: path.join(root, "apps", "admin-web", ".env.local"),
    required: [
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "SUPABASE_SERVICE_ROLE_KEY"
    ],
    optional: []
  },
  {
    label: "Parent mobile .env.local",
    file: path.join(root, "apps", "parent-mobile", ".env.local"),
    required: [
      "EXPO_PUBLIC_SUPABASE_URL",
      "EXPO_PUBLIC_SUPABASE_ANON_KEY",
      "EXPO_PUBLIC_PROJECT_SLUG"
    ],
    optional: ["EXPO_PUBLIC_PARENT_EAS_PROJECT_ID"]
  },
  {
    label: "Teacher mobile .env.local",
    file: path.join(root, "apps", "teacher-mobile", ".env.local"),
    required: [
      "EXPO_PUBLIC_SUPABASE_URL",
      "EXPO_PUBLIC_SUPABASE_ANON_KEY",
      "EXPO_PUBLIC_PROJECT_SLUG"
    ],
    optional: ["EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID"]
  }
];

function parseEnv(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  return Object.fromEntries(
    content
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.trim().startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      })
  );
}

let hasErrors = false;

console.log("MyFriendsKids ortam kontrolu");
console.log("");

for (const item of filesToCheck) {
  console.log(`- ${item.label}`);

  if (!fs.existsSync(item.file)) {
    console.log(`  HATA: Dosya bulunamadi -> ${item.file}`);
    hasErrors = true;
    continue;
  }

  const env = parseEnv(item.file);
  const missingRequired = item.required.filter((key) => !env[key]);
  const missingOptional = item.optional.filter((key) => !env[key]);

  if (!missingRequired.length) {
    console.log("  Zorunlu alanlar tamam.");
  } else {
    console.log(`  HATA: Eksik zorunlu alanlar -> ${missingRequired.join(", ")}`);
    hasErrors = true;
  }

  if (missingOptional.length) {
    console.log(`  UYARI: Eksik opsiyonel alanlar -> ${missingOptional.join(", ")}`);
  }
}

console.log("");

if (hasErrors) {
  console.log("Ortam kontrolu basarisiz.");
  process.exit(1);
}

console.log("Ortam kontrolu tamam.");
