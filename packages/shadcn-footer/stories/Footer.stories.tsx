import type { Meta, StoryObj } from "@storybook/react-vite"

import { Footer } from "../src"
import { FooterDemo } from "../src/demo"
import { FOOTER_VARIANTS } from "../src/lib/types"
import { withVariant } from "../src/demo/mock-config"

const meta = {
  title: "Footer",
  component: Footer,
  args: {
    config: withVariant("large-01"),
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...FOOTER_VARIANTS],
    },
    theme: {
      control: "inline-radio",
      options: ["default", "brand"],
    },
  },
} satisfies Meta<typeof Footer>

export default meta
type Story = StoryObj<typeof meta>

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-end bg-background">
      <div className="flex-1 px-6 py-16 text-sm text-muted-foreground">Page content</div>
      {children}
    </div>
  )
}

/** Mega link columns + social copyright bar. */
export const Large01: Story = {
  render: (args) => (
    <Frame>
      <Footer {...args} config={withVariant("large-01", args.theme)} variant="large-01" />
    </Frame>
  ),
}

export const Large01Brand: Story = {
  render: () => (
    <Frame>
      <Footer config={withVariant("large-01", "brand")} />
    </Frame>
  ),
}

export const Large05Newsletter: Story = {
  render: () => (
    <Frame>
      <Footer config={withVariant("large-05")} />
    </Frame>
  ),
}

export const Large09Cta: Story = {
  render: () => (
    <Frame>
      <Footer config={withVariant("large-09")} />
    </Frame>
  ),
}

export const Large03AppBadges: Story = {
  render: () => (
    <Frame>
      <Footer config={withVariant("large-03")} />
    </Frame>
  ),
}

export const Small01: Story = {
  render: () => (
    <Frame>
      <Footer config={withVariant("small-01")} />
    </Frame>
  ),
}

export const Small04: Story = {
  render: () => (
    <Frame>
      <Footer config={withVariant("small-04", "brand")} />
    </Frame>
  ),
}

/** Interactive playground with variant + theme selectors. */
export const Playground: Story = {
  render: () => <FooterDemo />,
  parameters: { controls: { disable: true } },
}

/** Every large + small variant on one page for visual scan. */
export const AllVariants: Story = {
  render: () => (
    <div className="space-y-10 bg-muted/20 py-10">
      {FOOTER_VARIANTS.map((variant) => (
        <div key={variant} className="space-y-2">
          <p className="px-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {variant}
          </p>
          <Footer config={withVariant(variant)} />
        </div>
      ))}
    </div>
  ),
  parameters: { controls: { disable: true } },
}
