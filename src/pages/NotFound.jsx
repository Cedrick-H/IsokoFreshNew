import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-6xl font-extrabold text-sun">404</p>
      <h1 className="mt-4 text-2xl font-bold text-forest">We could not find that page</h1>
      <div className="mt-8 flex gap-3">
        <Button to="/">Go home</Button>
        <Button to="/shop" variant="outline">Visit the shop</Button>
      </div>
    </div>
  )
}
