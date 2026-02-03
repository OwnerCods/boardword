import '@rainbow-me/rainbowkit/styles.css'
import '~~/styles/globals.css'
import { ScaffoldEthAppWithProviders } from '~~/components/ScaffoldEthAppWithProviders'
import { ThemeProvider } from '~~/components/ThemeProvider'
import LiveChat from "./chat/page";
import { getMetadata } from '~~/utils/scaffold-eth/getMetadata'

export const metadata = getMetadata({
  title: 'Crypto Syndicate',
  description: 'Crypto Syndicate',
})

const ScaffoldEthApp = ({ children }: { children: React.ReactNode }) => {
  return (
    <html suppressHydrationWarning>
      <body>
        <ThemeProvider enableSystem>
          
          <ScaffoldEthAppWithProviders>{children}
            <LiveChat />
          </ScaffoldEthAppWithProviders>
        </ThemeProvider>
      </body>
    </html>
  )
}

export default ScaffoldEthApp
