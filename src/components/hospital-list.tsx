'use client';

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import type { RankedHospital } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Stethoscope, Users, Navigation, Route } from 'lucide-react';

interface HospitalListProps {
  hospitals: RankedHospital[];
  isLoading: boolean;
}

function AvailabilityIndicator({ label, score }: { label: string, score: number }) {
    const getBadgeVariant = (score: number): "default" | "secondary" | "destructive" => {
        if (score >= 8) return 'default';
        if (score >= 5) return 'secondary';
        return 'destructive';
    };

    const getIcon = (label: string) => {
        if (label === 'Equipment') return <Stethoscope className="h-4 w-4" />;
        return <Users className="h-4 w-4" />;
    };
    
    const variant = getBadgeVariant(score);

    return (
        <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
                {getIcon(label)}
                <span>{label}</span>
            </div>
            <Badge variant={variant}>
                {score}/10
            </Badge>
        </div>
    );
}


export function HospitalList({ hospitals, isLoading }: HospitalListProps) {
  const hospitalImage = PlaceHolderImages.find(img => img.id === 'hospital-exterior');

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-headline">Finding Best Options...</h2>
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <div className="grid md:grid-cols-3">
              <div className="md:col-span-2 p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="space-y-3 pt-4">
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                </div>
              </div>
              <div className="relative min-h-[150px] md:min-h-full bg-muted">
                <Skeleton className="h-full w-full"/>
              </div>
            </div>
             <Separator />
            <div className="p-4">
                <Skeleton className="h-10 w-32" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (hospitals.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-card rounded-lg border-2 border-dashed">
            <Route className="h-16 w-16 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">Ready for dispatch</h3>
            <p className="mt-1 text-sm text-muted-foreground">Enter patient and location details to find the best hospitals.</p>
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold font-headline">Top 3 Recommended Hospitals</h2>
      {hospitals.map((hospital, index) => (
        <Card key={hospital.id} className={`overflow-hidden shadow-lg transition-all hover:shadow-xl ${index === 0 ? 'border-primary border-2' : ''}`}>
          {index === 0 && (
            <Badge className="absolute top-3 right-3 z-10">Best Match</Badge>
          )}
          <div className="grid md:grid-cols-3">
            <div className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="text-xl">{hospital.name}</CardTitle>
                    <CardDescription>{hospital.distanceKm.toFixed(1)} km away</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {hospital.flaggedSituation && (
                        <Badge variant="destructive" className="mb-2">ALERT: {hospital.flaggedSituation.toUpperCase()}</Badge>
                    )}
                    <AvailabilityIndicator label="Equipment" score={hospital.equipmentScore} />
                    <AvailabilityIndicator label="Doctors" score={hospital.doctorAvailabilityScore} />
                </CardContent>
            </div>
            {hospitalImage && (
                <div className="relative min-h-[150px] md:min-h-full">
                    <Image
                        src={hospitalImage.imageUrl}
                        alt={hospitalImage.description}
                        fill
                        className="object-cover"
                        data-ai-hint={hospitalImage.imageHint}
                        sizes="(max-width: 768px) 100vw, 33vw"
                    />
                </div>
            )}
          </div>
          <Separator />
          <CardFooter className="py-4">
            <Button asChild>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation className="mr-2 h-4 w-4" />
                Navigate
              </a>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
