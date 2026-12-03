import { onBeforeUnmount } from 'vue'
import { useTheme } from 'vuetify'

/**
 * Makes a story render with the SAME styles the app has.
 *
 * - Many project styles are scoped to `body[data-layout="default"]`: the `--c-text-*` / `--c-label-color`
 *   tokens (`src/assets/styles/styles.scss`) and the default-layout overrides
 *   (`src/assets/styles/layouts/default/**`: `v-list.scss`, `v-switch.scss`, `v-input.scss`, ...).
 *   The app sets the attribute in `useLayoutChanger`; Storybook does not, so it is set here.
 * - The dark theme must be switched GLOBALLY (as the app does), not with `VThemeProvider`: the project
 *   tokens are computed on `body`, so a nested provider would leave them in their light values.
 *
 * - With `data-layout="default"` the project paints `body` with the sidebar color, which shows up as a dark
 *   frame around the padded Storybook canvas. In the app that area is covered by the layout, so for the
 *   canvas `body` is painted with the surface color instead.
 *
 * All of it is restored when the story unmounts so other stories are not affected.
 */
export const useProjectLayout = (themeName: 'light' | 'dark' = 'light') => {
  const theme = useTheme()
  const previousTheme = theme.global.name.value
  const previousLayout = document.body.getAttribute('data-layout')
  const previousBackground = document.body.style.getPropertyValue('background-color')
  const previousBackgroundPriority = document.body.style.getPropertyPriority('background-color')

  document.body.setAttribute('data-layout', 'default')
  document.body.style.setProperty('background-color', 'rgb(var(--v-theme-surface))', 'important')
  theme.global.name.value = themeName

  onBeforeUnmount(() => {
    theme.global.name.value = previousTheme

    if (previousBackground)
      document.body.style.setProperty('background-color', previousBackground, previousBackgroundPriority)
    else
      document.body.style.removeProperty('background-color')

    if (previousLayout === null)
      document.body.removeAttribute('data-layout')
    else
      document.body.setAttribute('data-layout', previousLayout)
  })
}
