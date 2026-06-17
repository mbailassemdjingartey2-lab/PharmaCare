import { useState, useEffect } from 'react'
import { salesAPI, patientsAPI, medicinesAPI } from '../api'
import { Plus, ShoppingCart } from 'lucide-react'

export default function Sales() {
  const [sales, setSales] = useState([])
  const [patients, setPatients] = useState([])
  const [medicines, setMedicines] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    clientId: '',
    modePaiement: 'cash',
    items: []
  })
  const [currentItem, setCurrentItem] = useState({ medicamentId: '', quantite: 1 })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [salesRes, clientsRes, medicinesRes] = await Promise.all([
        fetch('/api/ventes', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/clients', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/medicines', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
      ])
      const salesData = await salesRes.json()
      const clientsData = await clientsRes.json()
      const medicinesData = await medicinesRes.json()
      setSales(salesData)
      setPatients(clientsData)
      setMedicines(medicinesData)
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
    }
  }

  const handleAddItem = () => {
    if (currentItem.medicamentId && currentItem.quantite > 0) {
      const medicine = medicines.find(m => m.id === parseInt(currentItem.medicamentId))
      if (medicine) {
        setFormData({
          ...formData,
          items: [
            ...formData.items,
            {
              medicamentId: parseInt(currentItem.medicamentId),
              quantite: parseInt(currentItem.quantite),
              prixUnitaire: medicine.prixVente,
              nom: medicine.nom
            }
          ]
        })
        setCurrentItem({ medicamentId: '', quantite: 1 })
      }
    }
  }

  const handleRemoveItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.items.length === 0) {
      alert('Veuillez ajouter au moins un article')
      return
    }

    try {
      const itemsToSend = formData.items.map(item => ({
        medicamentId: item.medicamentId,
        quantite: item.quantite,
        prixUnitaire: item.prixUnitaire
      }))

      const response = await fetch('/api/ventes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          clientId: formData.clientId || null,
          items: itemsToSend,
          modePaiement: formData.modePaiement
        })
      })

      if (response.ok) {
        setShowModal(false)
        setFormData({
          clientId: '',
          modePaiement: 'cash',
          items: []
        })
        setCurrentItem({ medicamentId: '', quantite: 1 })
        loadData()
      }
    } catch (error) {
      console.error('Erreur lors de la création de la vente:', error)
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({
      clientId: '',
      modePaiement: 'cash',
      items: []
    })
    setCurrentItem({ medicamentId: '', quantite: 1 })
  }

  const totalAmount = formData.items.reduce((sum, item) => sum + (item.quantite * item.prixUnitaire), 0)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Ventes</h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle vente
        </button>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Patient
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Paiement
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{sale.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {sale.client ? sale.client.nom : 'Client anonyme'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {sale.montant.toFixed(2)} FCFA
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {sale.modePaiement}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(sale.dateVente).toLocaleDateString('fr-FR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 m-4">
            <h2 className="text-xl font-bold mb-4">Nouvelle vente</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Client (optionnel)</label>
                  <select
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.clientId}
                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                  >
                    <option value="">Client anonyme</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Mode de paiement</label>
                  <select
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.modePaiement}
                    onChange={(e) => setFormData({ ...formData, modePaiement: e.target.value })}
                  >
                    <option value="cash">Espèces</option>
                    <option value="card">Carte bancaire</option>
                    <option value="check">Chèque</option>
                  </select>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-lg font-medium mb-3">Articles</h3>
                  
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Médicament</label>
                      <select
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                        value={currentItem.medicamentId}
                        onChange={(e) => setCurrentItem({ ...currentItem, medicamentId: e.target.value })}
                      >
                        <option value="">Sélectionner</option>
                        {medicines
                          .filter(m => m.quantite > 0)
                          .map((medicine) => (
                            <option key={medicine.id} value={medicine.id}>
                              {medicine.nom} - {medicine.prixVente.toFixed(2)} FCFA (Stock: {medicine.quantite})
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Quantité</label>
                      <input
                        type="number"
                        min="1"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500"
                        value={currentItem.quantite}
                        onChange={(e) => setCurrentItem({ ...currentItem, quantite: e.target.value })}
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={handleAddItem}
                        className="w-full px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                      >
                        Ajouter
                      </button>
                    </div>
                  </div>

                  {formData.items.length > 0 && (
                    <div className="border rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Médicament
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Quantité
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Prix unitaire
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Sous-total
                            </th>
                            <th className="px-4 py-2"></th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {formData.items.map((item, index) => (
                            <tr key={index}>
                              <td className="px-4 py-2 text-sm text-gray-900">{item.nom}</td>
                              <td className="px-4 py-2 text-sm text-gray-500">{item.quantite}</td>
                              <td className="px-4 py-2 text-sm text-gray-500">{item.prixUnitaire.toFixed(2)} FCFA</td>
                              <td className="px-4 py-2 text-sm font-medium text-gray-900">
                                {(item.quantite * item.prixUnitaire).toFixed(2)} FCFA
                              </td>
                              <td className="px-4 py-2">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(index)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  ×
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr>
                            <td colSpan="3" className="px-4 py-2 text-sm font-medium text-gray-900 text-right">
                              Total:
                            </td>
                            <td className="px-4 py-2 text-sm font-bold text-gray-900">
                              {totalAmount.toFixed(2)} FCFA
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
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
                  disabled={formData.items.length === 0}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300"
                >
                  <ShoppingCart className="w-4 h-4 inline mr-2" />
                  Valider la vente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
