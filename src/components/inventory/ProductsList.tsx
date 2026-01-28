import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Package, Search, Plus, Edit, Trash2, AlertTriangle 
} from 'lucide-react';
import { useInventory } from '@/hooks/useInventory';
import { formatCurrency } from '@/utils/export/formatters';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductsListProps {
  organizationId?: string;
  onEdit?: (productId: string) => void;
  onCreate?: () => void;
}

export const ProductsList = ({ organizationId, onEdit, onCreate }: ProductsListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { products, productsLoading } = useInventory(organizationId);

  const filteredProducts = products.filter(product => {
    if (!searchTerm) return true;
    return (
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Termékek
            </CardTitle>
            <CardDescription>
              Készletnyilvántartás és termékkezelés
            </CardDescription>
          </div>
          <Button onClick={onCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Új termék
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Keresés név, SKU vagy kategória alapján..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {productsLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Termék</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Kategória</TableHead>
                <TableHead>Egységár</TableHead>
                <TableHead>Készlet</TableHead>
                <TableHead>Státusz</TableHead>
                <TableHead className="w-[100px]">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    Nincs találat
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                    <TableCell>{product.category || '-'}</TableCell>
                    <TableCell>
                      {formatCurrency(product.unit_price || 0, product.currency || 'HUF')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {(product.min_stock_level && (product.reorder_point || 0) <= (product.min_stock_level || 0)) && (
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                        )}
                        {product.reorder_point || 0} {product.unit || 'db'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.is_active ? 'default' : 'secondary'}>
                        {product.is_active ? 'Aktív' : 'Inaktív'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onEdit?.(product.id)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductsList;
