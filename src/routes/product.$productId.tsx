import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Plus, Recycle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DemoNotice, EmptyState, ShopLink } from '@/components/circura/shared';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, money } from '@/lib/circura/catalogue';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/product/$productId')({ head: ({ params }) => pageHead(productById(params.productId)?.name ?? 'Sample product unavailable', 'Explore fictional CIRCURA product details and add a sample item to your demo cart. Not a real medicine or clinical recommendation.'), component: ProductDetail });
function ProductDetail() {
  const { productId } = Route.useParams();
  const product = productById(productId);
  const { dispatch, ready } = useDemo();
  if (!product) return <EmptyState title="This sample product is unavailable" action={<ShopLink/>}>Explore the rest of our fictional sample collection.</EmptyState>;
  return <div className="container-site section-space page-content"><Link to="/shop" className="flex items-center gap-2 text-xs text-primary"><ArrowLeft size={15}/>Back to the catalogue</Link><div className="product-detail-grid"><img src={product.image} alt={`${product.name} illustrative sample packaging`}/><div><div className="eyebrow">{product.category} · FICTIONAL SAMPLE</div><h1 className="detail-title">{product.name}</h1><p className="text-sm text-muted-foreground mt-3">{product.pack}</p><div className="mt-6 text-3xl text-primary font-medium">{money(product.price)} <del className="text-base text-muted-foreground">{money(product.mrp)}</del></div><p className="text-xs text-muted-foreground mt-2">Illustrative price in INR · no actual charge</p><p className="text-sm text-muted-foreground mt-6">{product.description}</p>{product.rx && <div className="demo-notice mt-6"><ShieldCheck size={17}/><div><strong>Sample prescription required.</strong> Use a non-sensitive sample file at checkout. Verification is simulated only.</div></div>}<Button size="lg" className="w-full mt-7" disabled={!ready} onClick={() => { dispatch({ type: 'add', productId }); toast.success(`${product.name} added to demo cart`); }}><Plus size={17}/>Add to demo cart</Button><Button asChild variant="outline" className="w-full mt-3"><Link to="/cart">View cart</Link></Button><p className="text-xs text-primary mt-5 flex gap-2 items-center"><Recycle size={16}/>Add an eligible waste return during demo checkout.</p></div></div><div className="mt-8"><DemoNotice>Packaging is illustrative. No medicine is supplied, and no medical claims or dosage guidance are offered.</DemoNotice></div></div>;
}
