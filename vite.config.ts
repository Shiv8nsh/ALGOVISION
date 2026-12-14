import { defineConfig } from 'vite'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
export default defineConfig({
  plugins: [
    {
      name: 'readable-javascript',
      enforce: 'pre',
      load(id) {
        if (!id.endsWith('.ts?source-js')) return
        const original = readFileSync(id.split('?')[0], 'utf8')
        const js = stripTypeScriptTypes(original)
          .split('\n')
          .map((l) => l.trimEnd())
          .join('\n')
        return 'export default ' + JSON.stringify(js)
      },
    },
    {
      name: 'trace-source-lines',
      enforce: 'pre',
      transform(code, id) {
        if (
          !/\/algorithms\/(sorting|search|structures|graphs|extras|advanced|boards)\.ts$/.test(
            id.replaceAll('\\', '/'),
          )
        )
          return
        let start = 0
        return code
          .split('\n')
          .map((line, i) => {
            if (/^export function /.test(line)) start = i
            return line.replace(
              /\bt\.(compare|swap|write|done|select|note|probe|state)\(/g,
              't.at(' + (i - start) + ').$1(',
            )
          })
          .join('\n')
      },
    },
  ],
})
