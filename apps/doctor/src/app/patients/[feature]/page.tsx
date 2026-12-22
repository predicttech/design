import { getWorkflow } from "@/src/flows"
import { Workspace } from "@/src/components/workspace"

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ feature: string }>
  searchParams: Promise<{ step?: string }>
}) {
  const { feature } = await params
  const { step } = await searchParams
  const page = await getWorkflow("patients/" + feature, step)
  return <Workspace key={page.key} page={page} />
}
