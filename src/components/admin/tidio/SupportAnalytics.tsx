import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { DatePicker } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line
} from 'recharts';
import { 
  Download, 
  Filter, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Clock,
  Users,
  Star
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AnalyticsData {
  period: string;
  total_conversations: number;
  new_conversations: number;
  resolved_conversations: number;
  avg_response_time: number;
  satisfaction_rating: number;
  unique_visitors: number;
}

export function SupportAnalytics() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [period, setPeriod] = useState('7d'); // 7d, 30d, 90d
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    to: new Date()
  });

  useEffect(() => {
    loadAnalytics();
  }, [period, dateRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const { data: analyticsData, error } = await supabase
        .from('tidio_analytics')
        .select('*')
        .gte('date', dateRange.from.toISOString().split('T')[0])
        .lte('date', dateRange.to.toISOString().split('T')[0])
        .order('date');

      if (error) throw error;

      if (analyticsData) {
        const formattedData = analyticsData.map(d => ({
          period: new Date(d.date).toLocaleDateString('pt-BR', { 
            month: 'short', 
            day: 'numeric' 
          }),
          total_conversations: d.total_conversations || 0,
          new_conversations: d.new_conversations || 0,
          resolved_conversations: d.resolved_conversations || 0,
          avg_response_time: d.avg_response_time_minutes || 0,
          satisfaction_rating: d.satisfaction_rating || 0,
          unique_visitors: d.unique_visitors || 0,
        }));
        setData(formattedData);
      }
    } catch (error) {
      console.error('Erro ao carregar analytics:', error);
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível carregar os dados analíticos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const csvContent = [
        ['Data', 'Total Conversas', 'Novas Conversas', 'Resolvidas', 'Tempo Resposta (min)', 'Satisfação', 'Visitantes'].join(','),
        ...data.map(row => [
          row.period,
          row.total_conversations,
          row.new_conversations,
          row.resolved_conversations,
          row.avg_response_time.toFixed(1),
          row.satisfaction_rating.toFixed(1),
          row.unique_visitors
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `analytics-atendimento-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: 'Export concluído',
        description: 'Dados exportados com sucesso!',
      });
    } catch (error) {
      toast({
        title: 'Erro no export',
        description: 'Não foi possível exportar os dados.',
        variant: 'destructive',
      });
    }
  };

  const updatePeriod = (newPeriod: string) => {
    setPeriod(newPeriod);
    const days = newPeriod === '7d' ? 7 : newPeriod === '30d' ? 30 : 90;
    setDateRange({
      from: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
      to: new Date()
    });
  };

  const calculateTrend = (metric: keyof AnalyticsData) => {
    if (data.length < 2) return { value: 0, isPositive: true };
    
    const recent = data.slice(-3).reduce((sum, d) => sum + (d[metric] as number), 0) / 3;
    const previous = data.slice(-6, -3).reduce((sum, d) => sum + (d[metric] as number), 0) / 3;
    
    const change = ((recent - previous) / previous) * 100;
    return { value: Math.abs(change), isPositive: change >= 0 };
  };

  const summary = {
    totalConversations: data.reduce((sum, d) => sum + d.total_conversations, 0),
    avgResponseTime: data.length > 0 ? data.reduce((sum, d) => sum + d.avg_response_time, 0) / data.length : 0,
    avgSatisfaction: data.length > 0 ? data.reduce((sum, d) => sum + d.satisfaction_rating, 0) / data.length : 0,
    totalVisitors: data.reduce((sum, d) => sum + d.unique_visitors, 0),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Carregando analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controles */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Select value={period} onValueChange={updatePeriod}>
                <SelectTrigger className="w-48">
                  <Calendar className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Últimos 7 dias</SelectItem>
                  <SelectItem value="30d">Últimos 30 dias</SelectItem>
                  <SelectItem value="90d">Últimos 90 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={exportData} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resumo do período */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total de Conversas</p>
                <p className="text-2xl font-bold">{summary.totalConversations}</p>
                <div className="flex items-center mt-1">
                  {calculateTrend('total_conversations').isPositive ? (
                    <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                  )}
                  <span className={`text-xs ${calculateTrend('total_conversations').isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {calculateTrend('total_conversations').value.toFixed(1)}%
                  </span>
                </div>
              </div>
              <Badge variant="outline">{period}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tempo Médio</p>
                <p className="text-2xl font-bold">{summary.avgResponseTime.toFixed(1)}min</p>
                <div className="flex items-center mt-1">
                  {calculateTrend('avg_response_time').isPositive ? (
                    <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                  ) : (
                    <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  )}
                  <span className={`text-xs ${!calculateTrend('avg_response_time').isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {calculateTrend('avg_response_time').value.toFixed(1)}%
                  </span>
                </div>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Satisfação Média</p>
                <p className="text-2xl font-bold">{summary.avgSatisfaction.toFixed(1)}/5</p>
                <div className="flex items-center mt-1">
                  {calculateTrend('satisfaction_rating').isPositive ? (
                    <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                  )}
                  <span className={`text-xs ${calculateTrend('satisfaction_rating').isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {calculateTrend('satisfaction_rating').value.toFixed(1)}%
                  </span>
                </div>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Visitantes Únicos</p>
                <p className="text-2xl font-bold">{summary.totalVisitors}</p>
                <div className="flex items-center mt-1">
                  {calculateTrend('unique_visitors').isPositive ? (
                    <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                  )}
                  <span className={`text-xs ${calculateTrend('unique_visitors').isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {calculateTrend('unique_visitors').value.toFixed(1)}%
                  </span>
                </div>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de conversas ao longo do tempo */}
      <Card>
        <CardHeader>
          <CardTitle>Volume de Conversas</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="new_conversations" 
                stackId="1"
                stroke="#3b82f6" 
                fill="#3b82f6" 
                fillOpacity={0.6}
                name="Novas Conversas"
              />
              <Area 
                type="monotone" 
                dataKey="resolved_conversations" 
                stackId="1"
                stroke="#22c55e" 
                fill="#22c55e" 
                fillOpacity={0.6}
                name="Resolvidas"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Gráficos de métricas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tempo de resposta */}
        <Card>
          <CardHeader>
            <CardTitle>Tempo de Resposta</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis label={{ value: 'Minutos', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value) => [`${value} min`, 'Tempo de Resposta']} />
                <Line 
                  type="monotone" 
                  dataKey="avg_response_time" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Satisfação */}
        <Card>
          <CardHeader>
            <CardTitle>Satisfação do Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis domain={[0, 5]} label={{ value: 'Nota', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value) => [`${value}/5`, 'Satisfação']} />
                <Line 
                  type="monotone" 
                  dataKey="satisfaction_rating" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  dot={{ fill: '#22c55e' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Visitantes únicos */}
      <Card>
        <CardHeader>
          <CardTitle>Visitantes Únicos por Dia</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Bar 
                dataKey="unique_visitors" 
                fill="#8b5cf6"
                name="Visitantes Únicos"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}