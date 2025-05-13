
import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter as FilterIcon } from 'lucide-react';
import { TransactionType, TransactionStatus } from '@/types/transaction';

interface FilterOptions {
  search: string;
  type: TransactionType | 'all';
  status: TransactionStatus | 'all';
  dateFrom: string;
  dateTo: string;
}

interface TransactionFilterProps {
  onFilterChange: (filters: FilterOptions) => void;
}

export function TransactionFilter({ onFilterChange }: TransactionFilterProps) {
  const [filters, setFilters] = React.useState<FilterOptions>({
    search: '',
    type: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: ''
  });

  const handleChange = (field: keyof FilterOptions, value: string) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      search: '',
      type: 'all' as const,
      status: 'all' as const,
      dateFrom: '',
      dateTo: ''
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Keresés azonosító vagy leírás alapján..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            className="pl-8"
          />
        </div>
        <Select
          value={filters.type}
          onValueChange={(value) => handleChange('type', value)}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Tranzakció típusa" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Összes típus</SelectItem>
            <SelectItem value="income">Bevétel</SelectItem>
            <SelectItem value="expense">Kiadás</SelectItem>
            <SelectItem value="withdrawal">Kivét</SelectItem>
            <SelectItem value="deposit">Befizetés</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.status}
          onValueChange={(value) => handleChange('status', value)}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Státusz" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Összes státusz</SelectItem>
            <SelectItem value="pending">Folyamatban</SelectItem>
            <SelectItem value="completed">Teljesítve</SelectItem>
            <SelectItem value="failed">Sikertelen</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Dátumtól</label>
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleChange('dateFrom', e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Dátumig</label>
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleChange('dateTo', e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            className="flex items-center gap-2"
            onClick={handleReset}
            type="button"
          >
            <FilterIcon className="h-4 w-4" />
            Alaphelyzet
          </Button>
          <Button
            className="flex items-center gap-2"
            type="button"
          >
            Szűrés
          </Button>
        </div>
      </div>
    </div>
  );
}
