'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { HospitalList } from '@/components/hospital-list';
import { findTopHospitals } from '@/app/actions';
import type { PatientCondition, RankedHospital } from '@/lib/types';
import { AlertCircle, HeartPulse, Loader2, MapPin, Search } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export function HospitalFinder() {
  const [patientCondition, setPatientCondition] = useState<PatientCondition | undefined>();
  const [location, setLocation] = useState<{ lat: number, lon: number } | null>(null);
  const [manualLat, setManualLat] = useState('');
  const [manualLon, setManualLon] = useState('');
  const [rankedHospitals, setRankedHospitals] = useState<RankedHospital[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  const handleGetLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lon: longitude });
        setManualLat(latitude.toFixed(6));
        setManualLon(longitude.toFixed(6));
        toast({
            title: "Location detected",
            description: "Your current location has been successfully updated.",
        });
      },
      () => {
        toast({
            variant: "destructive",
            title: "Location Error",
            description: "Unable to retrieve your location. Please enter it manually.",
        });
        setError('Unable to retrieve your location. Please enable location services or enter it manually.');
      }
    );
  };

  const handleSubmit = async () => {
    if (!patientCondition) {
      setError('Please select a patient condition.');
      return;
    }
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);

    if (isNaN(lat) || isNaN(lon)) {
      setError('Please provide a valid location (latitude and longitude).');
      return;
    }
    setLocation({ lat, lon });
    setError(null);
    setRankedHospitals([]);

    startTransition(async () => {
      try {
        const result = await findTopHospitals({
          patientCondition,
          ambulanceLatitude: lat,
          ambulanceLongitude: lon,
        });

        if (result && result.length > 0) {
          setRankedHospitals(result);
        } else {
          setError('No suitable hospitals found or an error occurred.');
          setRankedHospitals([]);
        }
      } catch (e) {
         setError('An unexpected error occurred while searching for hospitals.');
         setRankedHospitals([]);
      }
    });
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HeartPulse className="text-primary" />
                Dispatch Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="patient-condition">Patient Condition</Label>
                <Select onValueChange={(value: PatientCondition) => setPatientCondition(value)} value={patientCondition}>
                  <SelectTrigger id="patient-condition" className="w-full">
                    <SelectValue placeholder="Select condition..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mild">Mild</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <Label>Ambulance Location</Label>
                <div className="flex gap-2">
                    <Input
                        type="text"
                        placeholder="Latitude"
                        value={manualLat}
                        onChange={(e) => setManualLat(e.target.value)}
                        aria-label="Latitude"
                    />
                    <Input
                        type="text"
                        placeholder="Longitude"
                        value={manualLon}
                        onChange={(e) => setManualLon(e.target.value)}
                        aria-label="Longitude"
                    />
                </div>
                <Button variant="outline" className="w-full" onClick={handleGetLocation}>
                  <MapPin className="mr-2 h-4 w-4" /> Use Current Location
                </Button>
              </div>

              <Button className="w-full text-lg py-6" onClick={handleSubmit} disabled={isPending}>
                {isPending ? (
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                ) : (
                  <Search className="mr-2 h-6 w-6" />
                )}
                Find Best Hospitals
              </Button>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
            <HospitalList hospitals={rankedHospitals} isLoading={isPending} />
        </div>
      </div>
    </div>
  );
}
