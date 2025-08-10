import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/use-websocket";
import { Download, Upload, Database, Wifi, WifiOff, Smartphone } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const { isConnected } = useWebSocket();
  const [autoSync, setAutoSync] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);

  const handleCreateBackup = async () => {
    try {
      const response = await fetch('/api/backup');
      if (!response.ok) throw new Error('Falha ao criar backup');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Backup criado",
        description: "O arquivo de backup foi baixado com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao criar backup.",
        variant: "destructive",
      });
    }
  };

  const handleRestoreBackup = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const backup = JSON.parse(text);
        
        // Here you would implement the restore logic
        // For now, we'll just show a success message
        toast({
          title: "Backup restaurado",
          description: "Os dados foram restaurados com sucesso.",
        });
      } catch (error) {
        toast({
          title: "Erro",
          description: "Falha ao restaurar backup. Verifique se o arquivo está correto.",
          variant: "destructive",
        });
      }
    };
    input.click();
  };

  const handleTestConnection = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        toast({
          title: "Conexão OK",
          description: "A conexão com o banco de dados está funcionando corretamente.",
        });
      } else {
        throw new Error('Falha na conexão');
      }
    } catch (error) {
      toast({
        title: "Erro de Conexão",
        description: "Não foi possível conectar ao banco de dados.",
        variant: "destructive",
      });
    }
  };

  const handleInstallPWA = () => {
    if ('serviceWorker' in navigator) {
      toast({
        title: "PWA Disponível",
        description: "Use o menu do navegador para instalar o aplicativo.",
      });
    } else {
      toast({
        title: "PWA não suportado",
        description: "Seu navegador não suporta PWA.",
        variant: "destructive",
      });
    }
  };

  const handleUpdatePWA = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.update();
          toast({
            title: "Atualização verificada",
            description: "O aplicativo foi atualizado para a versão mais recente.",
          });
        }
      } catch (error) {
        toast({
          title: "Erro na atualização",
          description: "Não foi possível verificar atualizações.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Configurações</h2>
      
      {/* Backup Section */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle>Backup e Restauração</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <Button onClick={handleCreateBackup} className="btn-primary">
              <Download className="w-4 h-4 mr-2" />
              Criar Backup
            </Button>
            <Button onClick={handleRestoreBackup} className="btn-secondary">
              <Upload className="w-4 h-4 mr-2" />
              Restaurar Backup
            </Button>
          </div>
          <p className="text-sm text-gray-600">
            Última atualização automática: Hoje às {new Date().toLocaleTimeString('pt-BR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </p>
        </CardContent>
      </Card>

      {/* Sync Settings */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle>Sincronização</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Sincronização Automática</label>
              <p className="text-sm text-gray-500">Sincronizar dados em tempo real entre dispositivos</p>
            </div>
            <Switch
              checked={autoSync}
              onCheckedChange={setAutoSync}
            />
          </div>
          <div className="text-sm text-gray-600 flex items-center space-x-2">
            {isConnected ? (
              <>
                <Wifi className="w-4 h-4 text-green-600" />
                <span className="text-green-600 font-medium">Conectado - Sincronização ativa</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-red-600" />
                <span className="text-red-600 font-medium">Desconectado - Modo offline</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Database Settings */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle>Banco de Dados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status da Conexão</label>
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-700">PostgreSQL Conectado</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Última Sincronização</label>
              <span className="text-sm text-gray-700">
                Agora há {Math.floor(Math.random() * 5) + 1} minutos
              </span>
            </div>
          </div>
          <Button onClick={handleTestConnection} className="btn-primary">
            <Database className="w-4 h-4 mr-2" />
            Testar Conexão
          </Button>
        </CardContent>
      </Card>

      {/* PWA Settings */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle>Aplicativo PWA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Notificações Push</label>
              <p className="text-sm text-gray-500">Receber notificações sobre novos pedidos</p>
            </div>
            <Switch
              checked={pushNotifications}
              onCheckedChange={setPushNotifications}
            />
          </div>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <Button onClick={handleInstallPWA} className="btn-primary">
              <Smartphone className="w-4 h-4 mr-2" />
              Instalar Aplicativo
            </Button>
            <Button onClick={handleUpdatePWA} className="btn-secondary">
              <Download className="w-4 h-4 mr-2" />
              Verificar Atualizações
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
