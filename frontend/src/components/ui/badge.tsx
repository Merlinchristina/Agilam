import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#00843D] focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-[#00843D] text-[#FFFFFF] hover:bg-[#075B32]',
        secondary: 'bg-[#FFD34E]/55 text-[#075B32] hover:bg-[#FFD34E]/80',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
        outline: 'bg-[#FFF8E5] text-[#075B32]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
