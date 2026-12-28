#!/usr/bin/env bun

import crypto from 'node:crypto'

const userId = crypto.randomBytes(12).toHex()

console.log(`id = "${userId}"`)
