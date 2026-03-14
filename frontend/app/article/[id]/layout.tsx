export default function ArticleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { id: string }
}) {
  return <>{children}</>
}
