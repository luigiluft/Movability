import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Clock, 
  Users, 
  MessageCircle, 
  Star,
  Target,
  Calendar,
  Award
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Metrics {
  totalConversations: number;
  avgResponseTime: number;
  avgResolutionTime: number;
  satisfactionScore: number;
  activeAgents: number;
  todayMetrics: {
    newConversations: number;
    resolvedConversations: number;
    avgResponseTime: number;
  };
}

export function SupportMetrics() {
  const [metrics, setMetrics] = useState<Metrics>({
    totalConversations: 0,
    avgResponseTime: 0,
    avgResolutionTime: 0,
    satisfactionScore: 0,
    activeAgents: 0,
    todayMetrics: {
      newConversations: 0,
      resolvedConversations: 0,
      avgResponseTime: 0,
    }
  });
  const [loading, setLoading] = useState(true);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);

  useEffect(() => {
    loadMetrics();
    loadWeeklyData();
    loadStatusData();
  }, []);

  const loadMetrics = async () => {
    try {
      // Buscar conversas
      const { data: conversations } = await supabase
        .from('tidio_conversations')
        .select('*');

      // Buscar analytics de hoje
      const today = new Date().toISOString().split('T')[0];
      const { data: todayAnalytics } = await supabase
        .from('tidio_analytics')
        .select('*')
        .eq('date', today)
        .single();

      if (conversations) {
        const total = conversations.length;
        const ratings = conversations.filter(c => c.rating).map(c => c.rating);
        const avgSatisfaction = ratings.length > 0 
          ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
          : 0;

        const agents = [...new Set(conversations.filter(c => c.agent_name).map(c => c.agent_name))];

        setMetrics({
          totalConversations: total,
          avgResponseTime: todayAnalytics?.avg_response_time_minutes || 2.5,
          avgResolutionTime: todayAnalytics?.avg_resolution_time_hours || 4.2,
          satisfactionScore: avgSatisfaction,
          activeAgents: agents.length,
          todayMetrics: {
            newConversations: todayAnalytics?.new_conversations || 0,
            resolvedConversations: todayAnalytics?.resolved_conversations || 0,
            avgResponseTime: todayAnalytics?.avg_response_time_minutes || 0,
          }
        });
      }
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWeeklyData = async () => {
    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { data } = await supabase
        .from('tidio_analytics')
        .select('*')
        .gte('date', sevenDaysAgo.toISOString().split('T')[0])
        .order('date');

      if (data) {
        const formattedData = data.map(d => ({
          date: new Date(d.date).toLocaleDateString('pt-BR', { 
            month: 'short', 
            day: 'numeric' 
          }),
          conversas: d.total_conversations,
          resolvidas: d.resolved_conversations,
          tempo_resposta: d.avg_response_time_minutes
        }));
        setWeeklyData(formattedData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados semanais:', error);
    }
  };

  const loadStatusData = async () => {
    try {
      const { data: conversations } = await supabase
        .from('tidio_conversations')
        .select('status');

      if (conversations) {
        const statusCounts = conversations.reduce((acc, conv) => {
          acc[conv.status] = (acc[conv.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const colors = {
          active: '#22c55e',
          waiting: '#f59e0b',
          resolved: '#3b82f6',
          closed: '#6b7280'
        };

        const formattedData = Object.entries(statusCounts).map(([status, count]) => ({
          name: status === 'active' ? 'Ativas' :
                status === 'waiting' ? 'Aguardando' :
                status === 'resolved' ? 'Resolvidas' : 'Fechadas',
          value: count,
          fill: colors[status as keyof typeof colors] || '#6b7280'
        }));

        setStatusData(formattedData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados de status:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Carregando métricas...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tempo de Resposta</p>
                <p className="text-2xl font-bold">{metrics.avgResponseTime.toFixed(1)}min</p>
                <Progress value={Math.min((5 - metrics.avgResponseTime) * 20, 100)} className="mt-2" />
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Meta: &lt; 5 minutos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Satisfação</p>
                <p className="text-2xl font-bold">{metrics.satisfactionScore.toFixed(1)}/5</p>
                <Progress value={metrics.satisfactionScore * 20} className="mt-2" />
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Meta: &gt; 4.5
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolução</p>
                <p className="text-2xl font-bold">{metrics.avgResolutionTime.toFixed(1)}h</p>
                <Progress value={Math.min((24 - metrics.avgResolutionTime) / 24 * 100, 100)} className="mt-2" />
              </div>
              <Target className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Meta: &lt; 24 horas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Agentes Ativos</p>
                <p className="text-2xl font-bold">{metrics.activeAgents}</p>
                <Badge variant="outline" className="mt-2">
                  <Users className="h-3 w-3 mr-1" />
                  Online
                </Badge>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Métricas de hoje */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Métricas de Hoje
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <MessageCircle className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-600">{metrics.todayMetrics.newConversations}</p>
              <p className="text-sm text-muted-foreground">Novas Conversas</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Award className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-600">{metrics.todayMetrics.resolvedConversations}</p>
              <p className="text-sm text-muted-foreground">Resolvidas</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-600">
                {metrics.todayMetrics.avgResponseTime.toFixed(1)}min
              </p>
              <p className="text-sm text-muted-foreground">Tempo Médio</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendência semanal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Tendência Semanal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="conversas" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Conversas"
                />
                <Line 
                  type="monotone" 
                  dataKey="resolvidas" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  name="Resolvidas"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribuição por status */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tempo de resposta por dia */}
      <Card>
        <CardHeader>
          <CardTitle>Tempo de Resposta por Dia</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis label={{ value: 'Minutos', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => [`${value} min`, 'Tempo Resposta']} />
              <Bar 
                dataKey="tempo_resposta" 
                fill="#f59e0b"
                name="Tempo de Resposta"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}