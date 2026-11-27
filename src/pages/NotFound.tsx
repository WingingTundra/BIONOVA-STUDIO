import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <section className="bio-grid">
      <div className="container-x py-32">
        <p className="font-latin text-8xl font-extrabold text-primary">۴۰۴</p>
        <h1 className="mt-4 text-3xl text-navy">صفحه‌ای که دنبالش هستید پیدا نشد.</h1>
        <Button asChild className="mt-8 font-bold">
          <Link to="/">بازگشت به صفحه اول</Link>
        </Button>
      </div>
    </section>
  )
}
