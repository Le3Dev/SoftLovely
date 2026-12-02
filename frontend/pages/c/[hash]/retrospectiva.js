import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import { useCoupleData } from '../../../lib/coupleData'
import RetroPlayer from '../../../components/retro/RetroPlayer'

const shell = { minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0b0706', color: '#efe6d8', padding: 24, textAlign: 'center',
  fontFamily: 'ui-monospace, Consolas, monospace', letterSpacing: '.14em', textTransform: 'uppercase', fontSize: 12 }

export default function RetrospectivaPage() {
  const { hash } = useRouter().query
  const data = useCoupleData(hash)

  if (!hash || data.loading) return <div style={shell} role="status">montando a retrospectiva…</div>
  if (data.error || !data.couple) return (
    <div style={shell}>
      <div>
        <p>Não encontramos esta retrospectiva.</p>
        <Link href="/" style={{ display: 'inline-block', marginTop: 16, padding: '14px 20px', border: '1px solid #efe6d8', color: '#efe6d8' }}>Voltar ao início</Link>
      </div>
    </div>
  )

  return (
    <>
      <Head>
        <title>{`Retrospectiva ${new Date().getFullYear()} — ${data.coupleName}`}</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <RetroPlayer data={data} hash={hash} />
    </>
  )
}
