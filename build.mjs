import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const result = await build({
  entryPoints: ['app.tsx'],
  bundle: true,
  write: false,
  minify: true,
  legalComments: 'inline',
})
writeFileSync(
  'Wayfinder.html',
  '<!doctype html><html lang="zh-CN"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>问津 · Wayfinder</title><style>' +
    readFileSync('style.css') +
    '</style><div id=root></div><script>' +
    result.outputFiles[0].text +
    '</script></html>',
)
