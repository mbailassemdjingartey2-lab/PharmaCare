import { useState, useEffect } from 'react'
import { statsAPI } from '../api'
import { Pill, Users, ShoppingCart, DollarSign } from 'lucide-react'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [medicines, setMedicines] = useState([])
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [statsRes, medicinesRes, salesRes] = await Promise.all([
        fetch('/api/stats', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/medicines', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/ventes', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
      ])
      const statsData = await statsRes.json()
      const medicinesData = await medicinesRes.json()
      const salesData = await salesRes.json()
      
      setStats(statsData)
      setMedicines(medicinesData)
      setSales(salesData)
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error)
    } finally {
      setLoading(false)
    }
  }

  // Préparer les données pour les graphiques
  const categoryData = medicines.reduce((acc, med) => {
    const category = med.categorie || 'Autre'
    acc[category] = (acc[category] || 0) + 1
    return acc
  }, {})
  
  const categoryChartData = Object.entries(categoryData).map(([name, value]) => ({ name, value }))
  
  const stockData = medicines.map(med => ({
    name: med.nom,
    stock: med.quantite
  })).slice(0, 10)
  
  const salesByDate = sales.reduce((acc, sale) => {
    const date = new Date(sale.dateVente).toLocaleDateString('fr-FR')
    acc[date] = (acc[date] || 0) + sale.montant
    return acc
  }, {})
  
  const salesChartData = Object.entries(salesByDate)
    .slice(-7)
    .map(([date, montant]) => ({ date, montant }))
  
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

  if (loading) {
    return <div className="text-center py-12">Chargement...</div>
  }

  const cards = [
    {
      title: 'Total Médicaments',
      value: stats?.total_medicines || 0,
      icon: Pill,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Clients',
      value: stats?.total_clients || 0,
      icon: Users,
      color: 'bg-green-500',
    },
    {
      title: 'Total Ventes',
      value: stats?.total_ventes || 0,
      icon: ShoppingCart,
      color: 'bg-purple-500',
    },
    {
      title: 'Revenu Total',
      value: `${(stats?.total_revenue || 0).toFixed(2)} FCFA`,
      icon: DollarSign,
      color: 'bg-yellow-500',
    },
  ]

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Tableau de bord</h1>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.title} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`${card.color} rounded-md p-3`}>
                    <card.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {card.title}
                    </dt>
                    <dd className="text-3xl font-semibold text-gray-900">
                      {card.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Évolution des ventes */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Évolution des ventes (7 derniers jours)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="montant" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition des catégories */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Répartition des catégories</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* État des stocks */}
        <div className="bg-white shadow rounded-lg p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">État des stocks (Top 10)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stockData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="stock" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
