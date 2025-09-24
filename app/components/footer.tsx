export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Produit</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Fonctionnalités</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Sécurité</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">API</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Entreprise</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">À propos</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Blog</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Carrières</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Ressources</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Documentation</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Centre d'aide</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Légal</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Confidentialité</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Conditions</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900">Cookies</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            &copy; {new Date().getFullYear()} WAPI-ATM. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}