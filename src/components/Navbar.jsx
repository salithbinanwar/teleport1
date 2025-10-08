import { Link } from 'react-router-dom'

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-black/20 backdrop-blur-lg p-4 z-10">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <Link
          to="/"
          className="text-2xl font-bold text-white"
        >
          Teleport
        </Link>
        <div className="flex gap-4">
          <Link
            to="/vault"
            className="text-white hover:text-purple-300"
          >
            Vault
          </Link>
          {/* <Link
            to="/admin"
            className="text-white hover:text-purple-300"
          >
            Admin
          </Link> */}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
