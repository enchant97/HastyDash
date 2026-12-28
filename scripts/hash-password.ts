#!/usr/bin/env bun

const password = prompt("Password:");
const passwordConfirm = prompt("Password Confirm:");

if (!password) throw new Error("Password is required");
if (!passwordConfirm) throw new Error("Password Confirm is required");
if (password !== passwordConfirm) throw new Error("Password do not match")
if (password.length < 8) throw new Error("Password is too short, < 8")

const hash = await Bun.password.hash(password, "argon2id");

console.log(`passwordHash = "${hash}"`);
