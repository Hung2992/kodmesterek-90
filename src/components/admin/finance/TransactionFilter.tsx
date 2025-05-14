
import React, { useState } from 'react';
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
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    type: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: ''
  });
  
  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (field: keyof FilterOptions, value: string) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange(filters);
  }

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

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
        <div className="flex gap-2">
          <Button 
            type="button" 
            variant="outline" 
            className="flex items-center gap-2"
            onClick={toggleExpanded}
          >
            <FilterIcon className="h-4 w-4" />
            {isExpanded ? 'Kevesebb szűrő' : 'Több szűrő'}
          </Button>
          <Button type="submit">Szűrés</Button>
        </div>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Select
            value={filters.type}
            onValueChange={(value) => handleChange('type', value)}
          >
            <SelectTrigger>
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
            <SelectTrigger>
              <SelectValue placeholder="Státusz" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Összes státusz</SelectItem>
              <SelectItem value="pending">Folyamatban</SelectItem>
              <SelectItem value="completed">Teljesítve</SelectItem>
              <SelectItem value="failed">Sikertelen</SelectItem>
            </SelectContent>
          </Select>
          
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
          
          <div className="md:col-span-4 flex justify-end">
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={handleReset}
              type="button"
            >
              Alaphelyzet
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
