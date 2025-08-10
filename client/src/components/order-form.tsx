import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { OrderWithItems } from "@shared/schema";

const formSchema = z.object({
  clientName: z.string().min(1, "Nome do cliente é obrigatório"),
  clientPhone: z.string().min(1, "Telefone é obrigatório"),
  origin: z.enum(["whatsapp", "messenger", "instagram"], {
    required_error: "Origem é obrigatória",
  }),
  status: z.enum(["production", "ready", "delivered", "paid"]).default("production"),
  paidAmount: z.string().default("0"),
  items: z.array(z.object({
    product: z.string().min(1, "Nome do produto é obrigatório"),
    category: z.enum(["stationery", "mdf", "sublimation"], {
      required_error: "Categoria é obrigatória",
    }),
    quantity: z.number().min(1, "Quantidade deve ser maior que 0"),
    unitPrice: z.number().min(0, "Preço unitário deve ser maior ou igual a 0"),
    totalPrice: z.number().min(0),
  })).min(1, "Pelo menos um item é obrigatório"),
});

type FormData = z.infer<typeof formSchema>;

interface OrderFormProps {
  order?: OrderWithItems | null;
  onClose: () => void;
}

export default function OrderForm({ order, onClose }: OrderFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientName: order?.clientName || "",
      clientPhone: order?.clientPhone || "",
      origin: order?.origin || "whatsapp",
      status: order?.status || "production",
      paidAmount: order?.paidAmount || "0",
      items: order?.items?.map(item => ({
        product: item.product,
        category: item.category,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice),
        totalPrice: parseFloat(item.totalPrice),
      })) || [
        {
          product: "",
          category: "stationery" as const,
          quantity: 1,
          unitPrice: 0,
          totalPrice: 0,
        }
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const orderData = {
        order: {
          clientName: data.clientName,
          clientPhone: data.clientPhone,
          origin: data.origin,
          status: data.status,
          paidAmount: data.paidAmount,
          totalValue: "0", // Will be calculated on backend
        },
        items: data.items.map(item => ({
          product: item.product,
          category: item.category,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toString(),
          totalPrice: item.totalPrice.toString(),
        })),
      };

      if (order?.id) {
        return apiRequest("PATCH", `/api/orders/${order.id}`, orderData.order);
      } else {
        return apiRequest("POST", "/api/orders", orderData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({
        title: order ? "Pedido atualizado" : "Pedido criado",
        description: order 
          ? "O pedido foi atualizado com sucesso." 
          : "O novo pedido foi criado com sucesso.",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Falha ao ${order ? 'atualizar' : 'criar'} pedido: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async () => {
      if (!order?.id) throw new Error("ID do pedido não encontrado");
      return apiRequest("DELETE", `/api/orders/${order.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({
        title: "Pedido excluído",
        description: "O pedido foi excluído com sucesso.",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Falha ao excluir pedido: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Calculate item totals
  const calculateItemTotal = (index: number) => {
    const quantity = form.watch(`items.${index}.quantity`);
    const unitPrice = form.watch(`items.${index}.unitPrice`);
    const total = quantity * unitPrice;
    form.setValue(`items.${index}.totalPrice`, total);
  };

  // Calculate order total
  const calculateOrderTotal = () => {
    const items = form.watch("items");
    return items.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  // Watch for paid status changes to auto-update paid amount
  const status = form.watch("status");
  useEffect(() => {
    if (status === "paid") {
      const totalValue = calculateOrderTotal();
      form.setValue("paidAmount", totalValue.toString());
    }
  }, [status, form]);

  const addItem = () => {
    append({
      product: "",
      category: "stationery",
      quantity: 1,
      unitPrice: 0,
      totalPrice: 0,
    });
  };

  const onSubmit = (data: FormData) => {
    createOrderMutation.mutate(data);
  };

  const handleDelete = () => {
    if (order?.id && confirm("Tem certeza que deseja excluir este pedido?")) {
      deleteOrderMutation.mutate();
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Client Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="clientName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do Cliente</FormLabel>
                <FormControl>
                  <Input placeholder="Digite o nome completo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="clientPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input placeholder="(11) 99999-9999" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Order Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="origin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origem</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a origem" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="messenger">Messenger</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="production">Em produção</SelectItem>
                    <SelectItem value="ready">Trabalho pronto</SelectItem>
                    <SelectItem value="delivered">Produto retirado</SelectItem>
                    <SelectItem value="paid">Produto pago</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="paidAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor Pago</FormLabel>
                <FormControl>
                  <Input
                    type="text"
                    placeholder="0"
                    {...field}
                    onChange={(e) => {
                      let value = e.target.value;
                      // Remove caracteres não numéricos exceto vírgula e ponto
                      value = value.replace(/[^\d,.-]/g, '');
                      
                      // Se não tem vírgula nem ponto, assume valor inteiro
                      if (!value.includes(',') && !value.includes('.')) {
                        if (value) {
                          field.onChange(value);
                        }
                      } else {
                        // Substitui vírgula por ponto para processamento
                        const processedValue = value.replace(',', '.');
                        field.onChange(processedValue);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Items Section */}
        <div className="border-t pt-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-medium text-gray-900">Itens do Pedido</h4>
            <Button type="button" onClick={addItem} className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Item
            </Button>
          </div>
          
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border border-gray-200 rounded-lg">
                <FormField
                  control={form.control}
                  name={`items.${index}.product`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Produto</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome do produto" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.category`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="stationery">Papelaria</SelectItem>
                          <SelectItem value="mdf">MDF</SelectItem>
                          <SelectItem value="sublimation">Sublimação</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.quantity`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantidade</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          onChange={(e) => {
                            field.onChange(parseInt(e.target.value) || 0);
                            calculateItemTotal(index);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.unitPrice`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor Unitário</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="0"
                          {...field}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove caracteres não numéricos exceto vírgula e ponto
                            value = value.replace(/[^\d,.-]/g, '');
                            
                            // Se não tem vírgula nem ponto, assume valor inteiro
                            if (!value.includes(',') && !value.includes('.')) {
                              if (value) {
                                const numValue = parseFloat(value);
                                field.onChange(numValue);
                                calculateItemTotal(index);
                              }
                            } else {
                              // Substitui vírgula por ponto para processamento
                              const processedValue = value.replace(',', '.');
                              const numValue = parseFloat(processedValue) || 0;
                              field.onChange(numValue);
                              calculateItemTotal(index);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.totalPrice`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total</FormLabel>
                      <FormControl>
                        <Input
                          readOnly
                          value={new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(field.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total Section */}
        <div className="border-t pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-sm text-gray-600">Valor Total do Pedido</div>
              <div className="text-2xl font-bold text-gray-900">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(calculateOrderTotal())}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600">Valor Pago</div>
              <div className="text-xl font-bold text-green-600">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(parseFloat(form.watch("paidAmount") || "0"))}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600">Valor Restante</div>
              <div className="text-xl font-bold text-red-600">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(Math.max(0, calculateOrderTotal() - parseFloat(form.watch("paidAmount") || "0")))}
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-between pt-6 border-t">
          <div>
            {order && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteOrderMutation.isPending}
              >
                {deleteOrderMutation.isPending ? "Excluindo..." : "Excluir Pedido"}
              </Button>
            )}
          </div>
          <div className="flex space-x-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={createOrderMutation.isPending}
              className="btn-primary"
            >
              {createOrderMutation.isPending
                ? order ? "Atualizando..." : "Salvando..."
                : order ? "Atualizar Pedido" : "Salvar Pedido"
              }
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
