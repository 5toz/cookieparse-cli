# cookieparse-cli

Parse Set-Cookie headers from a text file into a table of cookie names, values, domains, paths, expiry and security flags. Each non-empty input line is treated as one header; a leading `Set-Cookie:` is ignored.

```sh
node --experimental-strip-types src/cli.ts headers.txt
```

Add `--json` for machine-readable output:

```sh
node --experimental-strip-types src/cli.ts headers.txt --json
```
