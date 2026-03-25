/**
 * Common components barrel export
 * Centralized exports for all reusable UI components
 */

// Basic Components
export { Button } from './Button';
export type { ButtonProps } from '@/types/common.types';

export { Card, CardHeader, CardTitle, CardContent } from './Card';
export type { CardProps } from '@/types/common.types';

export { Input } from './Input';
export type { InputProps } from '@/types/common.types';

export { Table } from './Table';
export type { TableProps } from '@/types/common.types';

// Radix-based Components (from ntis-ui)
export { Badge, badgeVariants } from './Badge';
export { Checkbox } from './checkbox';
export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './dialog';
export { Popover, PopoverTrigger, PopoverContent } from './Popover';
export { 
  Select, 
  SelectContent, 
  SelectGroup, 
  SelectItem, 
  SelectLabel, 
  SelectScrollDownButton, 
  SelectScrollUpButton, 
  SelectSeparator, 
  SelectTrigger, 
  SelectValue 
} from './select';
export { Drawer } from './Drawer';
export { Tabs, TabsList, TabsTrigger, TabsContent } from './Tabs';
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './Tooltip';
export { Avatar, AvatarFallback } from './Avatar';
export { Label } from './label';
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './accordion';
export { RadioGroup, RadioGroupItem } from './radio-group';
export { Skeleton } from './Skeleton';

// Specialized Components
export { MasterTable } from './MasterTable';
export { SearchInput } from './SearchInput';
export { SearchSelect } from './SearchSelect';
export { StatusBadge } from './StatusBadge';
export { TableHeader } from './TableHeader';
export { ActionButton, ActionButtons, EditButton, DeleteButton, ViewButton } from './ActionButtons';
export { ValidationMessage } from './ValidationMessage';
export { ToggleSwitch } from './ToggleSwitch';
