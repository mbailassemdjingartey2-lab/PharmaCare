import { useState, useEffect } from 'react'
import { ArrowDown, ArrowUp, AlertTriangle, Package } from 'lucide-react'

export default function Stock() {
  const [movements, setMovements] = useState([])
  const [alertes, setAlertes] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    medicamentId: '',
    type: 'entree',
    quantite: '',
    motif: ''
  })
  const [medicaments, setMedicaments] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [movementsRes, alertesRes, medicinesRes] = await Promise.all([
        fetch('/api/stock/movements', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/alertes', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/medicines', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
      ])

      const movementsData = await movementsRes.json()
      const alertesData = await alertesRes.json()
      const medicinesData = await medicinesRes.json()

      setMovements(movementsData)
      setAlertes(alertesData)
      setMedicines(medicinesData)
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/stock/adjust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setShowModal(false)
        setFormData({
          medicamentId: '',
          type: 'entree',
          quantite: '',
          motif: ''
        })
        loadData()
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajustement:', error)
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({
      medicamentId: '',
      type: 'entree',
      quantite: '',
      motif: ''
    })
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Gestion du Stock</h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Package className="w-4 h-4 mr-2" />
          Ajuster le stock
        </button>
      </div>

      {/* Alertes */}
      {alertes && (
        <div className="space-y-4 mb-6">
          {alertes.ruptureStock && alertes.ruptureStock.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                <h3 className="font-semibold text-red-900">Rupture de stock</h3>
              </div>
              <ul className="mt-2 space-y-1">
                {alertes.ruptureStock.map(m => (
                  <li key={m.id} className="text-sm text-red-700">{m.nom} - Stock: {m.quantite}</li>
                ))}
              </ul>
            </div>
          )}

          {alertes.stockFaible && alertes.stockFaible.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                <h3 className="font-semibold text-yellow-900">Stock faible</h3>
              </div>
              <ul className="mt-2 space-y-1">
                {alertes.stockFaible.map(m => (
                  <li key={m.id} className="text-sm text-yellow-700">{m.nom} - Stock: {m.quantite}</li>
                ))}
              </ul>
            </div>
          )}

          {alertes.expirationProche && alertes.expirationProche.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />
                <h3 className="font-semibold text-orange-900">Expiration proche (30 jours)</h3>
              </div>
              <ul className="mt-2 space-y-1">
                {alertes.expirationProche.map(m => (
                  <li key={m.id} className="text-sm text-orange-700">{m.nom} - Expire: {new Date(m.dateExpiration).toLocaleDateString('fr-FR')}</li>
                ))}
              </ul>
            </div>
          )}

          {alertes.expires && alertes.expires.length > 0 && (
            <div className="bg-red-100 border border-red-300 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-red-800 mr-2" />
                <h3 className="font-semibold text-red-900">Médicaments expirés</h3>
              </div>
              <ul className="mt-2 space-y-1">
                {alertes.expires.map(m => (
                  <li key={m.id} className="text-sm text-red-800">{m.nom} - Expiré le: {new Date(m.dateExpiration).toLocaleDateString('fr-FR')}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Historique des mouvements */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Historique des mouvements</h2>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Médicament
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quantité
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Motif
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {movements.map((movement) => (
              <tr key={movement.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(movement.dateMouvement).toLocaleString('fr-FR')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {movement.medicament?.nom}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {movement.type === 'entree' ? (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <ArrowUp className="w-3 h-3 mr-1" />
                      Entrée
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <ArrowDown className="w-3 h-3 mr-1" />
                      Sortie
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {movement.quantite}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {movement.motif}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Ajuster le stock</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Médicament</label>
                  <select
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.medicamentId}
                    onChange={(e) => setFormData({ ...formData, medicamentId: e.target.value })}
                  >
                    <option value="">Sélectionner</option>
                    {medicaments.map((med) => (
                      <option key={med.id} value={med.id}>
                        {med.nom} (Stock actuel: {med.quantite})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type de mouvement</label>
                  <select
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="entree">Entrée de stock</option>
                    <option value="sortie">Sortie de stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantité</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.quantite}
                    onChange={(e) => setFormData({ ...formData, quantite: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Motif</label>
                  <input
                    type="text"
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.motif}
                    onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                    placeholder="Ex: Réception de commande, Casse, etc."
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                >
                  Valider
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
