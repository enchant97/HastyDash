#!/usr/bin/env bun

import crypto from 'node:crypto'

const sessionSecret = crypto.randomBytes(64).toHex()

console.log(`sessionSecret = "${sessionSecret}"`)
