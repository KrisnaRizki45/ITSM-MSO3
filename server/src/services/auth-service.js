import bcrypt from "bcryptjs";
import { db, hasSupabase } from "../config/supabase.js";
import { demoUsers } from "./demo-data.js";

async function findAppUserByIdentifier(identifier) {
  const normalizedIdentifier = identifier.toLowerCase().trim();

  if (!hasSupabase) {
    const user = demoUsers.find(
      (item) =>
        item.email.toLowerCase() === normalizedIdentifier ||
        item.username?.toLowerCase() === normalizedIdentifier,
    );
    if (!user) throw new Error("Akun tidak ditemukan.");
    return user;
  }

  const scopedDb = db();
  const usernameOrEmail = `email.eq.${normalizedIdentifier},username.eq.${normalizedIdentifier}`;

  let response = await scopedDb.from("app_users").select("*").or(usernameOrEmail).limit(1);

  if (response.error && /username/i.test(response.error.message)) {
    response = await scopedDb.from("app_users").select("*").eq("email", normalizedIdentifier).limit(1);
  }

  if (response.error) {
    throw new Error("Gagal membaca data akun.");
  }

  const user = response.data?.[0];
  if (!user) {
    throw new Error("Akun tidak ditemukan.");
  }

  return user;
}

async function verifyAppPassword(appUser, password) {
  if (!appUser.password_hash) {
    throw new Error("Akun belum memiliki password. Silakan set password dari management users.");
  }

  const matched = await bcrypt.compare(password, appUser.password_hash);
  if (!matched) {
    throw new Error("Username/email atau password tidak valid.");
  }
}

export async function loginWithPassword({ identifier, password }) {
  if (!identifier || !password) {
    throw new Error("Username/email dan password wajib diisi.");
  }

  if (!hasSupabase) {
    const user = await findAppUserByIdentifier(identifier);

    if (password !== "password") {
      throw new Error("Username/email atau password tidak valid.");
    }

    return {
      id: user.id,
      username: user.username || user.email,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    };
  }

  const appUser = await findAppUserByIdentifier(identifier);
  if (!appUser.is_active) {
    throw new Error("Akun Anda sedang nonaktif.");
  }

  await verifyAppPassword(appUser, password);

  return {
    id: appUser.id,
    username: appUser.username || appUser.email,
    email: appUser.email,
    fullName: appUser.full_name,
    role: appUser.role,
  };
}

export async function getAppUserProfile(identifier) {
  const user = await findAppUserByIdentifier(identifier);
  return {
    id: user.id,
    username: user.username || user.email,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
  };
}
