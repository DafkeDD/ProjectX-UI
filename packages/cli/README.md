# projectx-ui

CLI for [ProjectX UI](https://ui.dafkedd.be): copies components straight into your project, the way shadcn/ui does. The code is yours afterwards. Every component comes in React or HTML, with plain CSS or Tailwind. No dependencies; Node 20 or newer.

```bash
npx projectx-ui init                    # tokens, base CSS and helpers
npx projectx-ui add button card dialog  # copy components (+ their dependencies)
npx projectx-ui add button --style tailwind
npx projectx-ui add --all               # everything at once
npx projectx-ui update                  # update everything + add new components
npx projectx-ui list                    # overview
```

The component registry ships inside this package, so it works offline. Documentation, live demos and the source of every component: **https://ui.dafkedd.be**. Source code: https://github.com/DafkeDD/ProjectX-UI.
