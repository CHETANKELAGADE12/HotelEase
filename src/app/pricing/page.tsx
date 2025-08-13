"use client";

import * as React from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Sparkles, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getOptimalPrice } from './actions';
import type { DynamicPricingOutput } from '@/ai/flows/dynamic-pricing-ai';
import PageHeader from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { rooms } from '@/lib/data';

const formSchema = z.object({
  currentDate: z.date({
    required_error: "A date is required.",
  }),
  roomType: z.string().min(1, 'Room type is required'),
  currentPrice: z.coerce.number().min(1, 'Current price must be positive'),
  occupancyRate: z.coerce.number().min(0).max(1, 'Occupancy rate must be between 0 and 1'),
  historicalData: z.string().min(1, 'Historical data is required'),
  localEvents: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;
const uniqueRoomTypes = [...new Set(rooms.map((room) => room.type))];

export default function PricingPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<DynamicPricingOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currentDate: new Date(),
      roomType: 'Single',
      currentPrice: 9600,
      occupancyRate: 0.82,
      historicalData: 'Last year on this date, for a Single room, occupancy was 75% at a price of ₹8800. A week-long conference was in town.',
      localEvents: 'City Marathon this weekend.',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      const formattedData = {
        ...data,
        currentDate: format(data.currentDate, 'yyyy-MM-dd'),
      };
      const response = await getOptimalPrice(formattedData);
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get pricing suggestion. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Dynamic Pricing AI"
          description="Leverage AI to get optimal room price suggestions."
        />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Input Parameters</CardTitle>
                <CardDescription>Provide details to get a price suggestion from the AI.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="currentDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={'outline'}
                              className={cn(
                                'w-full justify-start text-left font-normal',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? (
                                format(field.value, 'PPP')
                              ) : (
                                <span>Pick a date</span>
                              )}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date('1900-01-01')}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roomType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a room type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {uniqueRoomTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currentPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Price (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="10000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="occupancyRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Occupancy Rate</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.75" {...field} />
                      </FormControl>
                      <FormDescription>A value between 0 (0%) and 1 (100%).</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="historicalData"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Historical Data</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe historical performance..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="localEvents"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Local Events (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Any major local events..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                 <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    'Getting suggestion...'
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Suggest Price
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>
      <div className="flex flex-col gap-6 lg:pt-[6.5rem]">
         <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Suggestion
            </CardTitle>
            <CardDescription>The AI's suggested optimal price and reasoning will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="min-h-[200px]">
            {isLoading && (
              <div className="flex h-full min-h-[200px] items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Wand2 className="h-8 w-8 animate-pulse" />
                  <span>Generating suggestion...</span>
                </div>
              </div>
            )}
            {result && !isLoading && (
               <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Suggested Price</p>
                  <p className="text-4xl font-bold text-primary">₹{result.suggestedPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Reasoning</p>
                  <p className="text-muted-foreground">{result.reasoning}</p>
                </div>
              </div>
            )}
             {!result && !isLoading && (
              <div className="flex h-full min-h-[200px] items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <p>Your suggestion will appear here.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
