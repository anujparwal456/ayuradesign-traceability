import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, User, Package, TestTube, FileText, ExternalLink } from "lucide-react"
import type { ProvenanceBundle } from "@/lib/types"

interface ProvenanceTimelineProps {
  provenance: ProvenanceBundle
}

export function ProvenanceTimeline({ provenance }: ProvenanceTimelineProps) {
  const { finalProduct, batches, collections, qualityTests } = provenance

  // Create timeline events in chronological order
  const timelineEvents = [
    ...collections.map((collection) => ({
      type: "collection",
      timestamp: collection.timestamp,
      title: "Herb Collection",
      description: `${collection.species} collected by farmer ${collection.farmerId}`,
      location: `${collection.gps.lat.toFixed(2)}, ${collection.gps.lon.toFixed(2)}`,
      data: collection,
      icon: User,
      color: "bg-green-500",
    })),
    ...batches.map((batch) => ({
      type: "batch",
      timestamp: batch.createdAt,
      title: "Batch Creation",
      description: `${batch.weightKg}kg batch created from ${batch.collectionIds.length} collections`,
      location: `Hub: ${batch.hubId}`,
      data: batch,
      icon: Package,
      color: "bg-blue-500",
    })),
    ...qualityTests.map((test) => ({
      type: "test",
      timestamp: test.createdAt,
      title: `${test.testType} Quality Test`,
      description: `${test.status} - Moisture: ${test.moisturePercent}%, Pesticide: ${test.pesticidePass ? "Pass" : "Fail"}`,
      location: `Lab: ${test.labId}`,
      data: test,
      icon: TestTube,
      color: test.status === "PASS" ? "bg-green-500" : "bg-red-500",
    })),
    {
      type: "final",
      timestamp: finalProduct.createdAt,
      title: "Final Product",
      description: `${finalProduct.formulation} - ${finalProduct.unitsProduced} units produced`,
      location: `Manufacturer: ${finalProduct.manufacturerId}`,
      data: finalProduct,
      icon: Package,
      color: "bg-purple-500",
    },
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  return (
    <div className="space-y-6">
      {/* Product Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {finalProduct.formulation}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-medium">Units Produced</div>
              <div className="text-muted-foreground">{finalProduct.unitsProduced}</div>
            </div>
            <div>
              <div className="font-medium">Manufacturing Date</div>
              <div className="text-muted-foreground">{new Date(finalProduct.createdAt).toLocaleDateString()}</div>
            </div>
            <div>
              <div className="font-medium">Status</div>
              <Badge variant={finalProduct.status === "SELLABLE" ? "default" : "secondary"}>
                {finalProduct.status}
              </Badge>
            </div>
            <div>
              <div className="font-medium">Blockchain</div>
              <Badge variant={finalProduct.onChain ? "default" : "destructive"}>
                {finalProduct.onChain ? "Verified" : "Pending"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Traceability Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

            <div className="space-y-6">
              {timelineEvents.map((event, index) => {
                const Icon = event.icon
                return (
                  <div key={index} className="relative flex items-start gap-4">
                    {/* Timeline dot */}
                    <div
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full ${event.color} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    {/* Event content */}
                    <div className="flex-1 min-w-0 pb-6">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium">{event.title}</h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground mb-2">{event.description}</p>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                        <MapPin className="h-3 w-3" />
                        {event.location}
                      </div>

                      {/* Additional details based on event type */}
                      {event.type === "test" && event.data.reportUrl && (
                        <Button size="sm" variant="outline" className="mt-2 bg-transparent">
                          <FileText className="h-3 w-3 mr-1" />
                          View Report
                          <ExternalLink className="h-3 w-3 ml-1" />
                        </Button>
                      )}

                      {event.data.txId && (
                        <div className="mt-2">
                          <Badge variant="outline" className="text-xs">
                            TX: {event.data.txId.substring(0, 8)}...
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
