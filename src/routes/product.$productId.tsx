import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Recycle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { DemoNotice, EmptyState, ShopLink } from '@/components/circura/shared';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, money } from '@/lib/circura/catalogue';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/product/$productId')({ head: ({ params }) => pageHead(productById(params.productId)?.name ?? 'Product unavailable', 'Product details for a fictional CIRCURA item. Not a real medicine or clinical recommendation.'), component: ProductDetail });
function ProductDetail() {
  const { productId } = Route.useParams();
  const product = productById(productId);
  const { dispatch, ready } = useDemo();
  if (!product) return <div className="container-site page-content"><EmptyState title="This product is unavailable" action={<ShopLink/>}>Browse the rest of the catalogue.</EmptyState></div>;
  return <div className="container-site section-space page-content">
    <Link to="/shop" className="back-link link"><ArrowLeft size={16}/>Back to the catalogue</Link>
    <div className="product-detail-grid">
      <div className="product-detail__media"><img src={product.image} alt={`${product.name} packaging`} width={627} height={627}/></div>
      <div>
        <div className="eyebrow">{product.category}</div>
        <h1 className="detail-title">{product.name}</h1>
        <p className="detail-pack">{product.pack}</p>
        <p className="detail-price">{money(product.price)} <del>{money(product.mrp)}</del></p>
        <p className="detail-note">Prices are in INR. No charge is made.</p>
        <p className="detail-description">{product.description}</p>
        {product.rx && <div className="demo-notice detail-rx"><ShieldCheck size={17}/><div><strong>Prescription required.</strong> Upload a non-sensitive file at checkout. Verification is simulated only.</div></div>}
        <div className="detail-actions">
          <button type="button" className="btn btn--primary" disabled={!ready} onClick={() => { dispatch({ type: 'add', productId }); toast.success(`${product.name} is in your cart`); }}>Add to cart</button>
          <Link to="/cart" className="btn btn--secondary">View cart</Link>
        </div>
        <p className="detail-return"><Recycle size={18}/>Add a waste return for your empty packs at checkout.</p>
      </div>
    </div>
    <div className="mt-8"><DemoNotice>Packaging is illustrative. No medicine is supplied, and no medical claims or dosage guidance are offered.</DemoNotice></div>
  </div>;
}
