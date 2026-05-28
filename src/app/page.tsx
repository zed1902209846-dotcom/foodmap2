import { ShopExplorer } from "@/components/shop-explorer";
import { listShops } from "@/lib/data";

export default async function HomePage() {
  const shops = await listShops();

  return <ShopExplorer initialShops={shops as never} />;
}
