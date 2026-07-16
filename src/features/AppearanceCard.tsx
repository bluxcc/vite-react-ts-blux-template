import { setAppearance, useBlux } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button } from '../components/ui'
import { LINKS } from '../lib'

const SWATCHES = ['#aa3bff', '#2563eb', '#16a34a', '#f59e0b', '#ec4899']

const code = `import { setAppearance, useBlux } from '@bluxcc/react'

// Restyle the modal at runtime. You can also set the initial
// look via <BluxProvider config={{ appearance: { ... } }}>.
setAppearance({
  accentColor: '#aa3bff',
  borderRadius: '16px',
  // background, textColor, fontFamily, logo, boxShadow, ... all supported
})

const { login } = useBlux()
login() // opens the modal with the new theme`

/**
 * Blux modals are themeable. `setAppearance` patches the theme live; the same
 * object shape can be passed as `config.appearance` for the initial style.
 */
export function AppearanceCard() {
  const { login } = useBlux()

  const apply = (accentColor: string) => {
    setAppearance({ accentColor })
    login()
  }

  return (
    <DemoCard
      title="Appearance"
      hook="setAppearance()"
      docs={`${LINKS.docs}/configuration`}
      description="Match the modal to your brand — accent color, radius, fonts, background, logo and more. Tap a color to re-theme and open the login modal."
      code={code}
    >
      <div className="row wrap">
        {SWATCHES.map((c) => (
          <button
            key={c}
            className="swatch"
            style={{ background: c }}
            title={`Apply ${c}`}
            onClick={() => apply(c)}
          />
        ))}
      </div>
      <div className="row actions">
        <Button variant="ghost" onClick={() => apply('#aa3bff')}>
          Reset & preview
        </Button>
      </div>
    </DemoCard>
  )
}
