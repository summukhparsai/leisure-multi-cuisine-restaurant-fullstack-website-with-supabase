import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Calendar, Clock, Users } from "lucide-react";

interface Booking {
  id: string;
  guest_name: string;
  guest_phone: string;
  booking_date: string;
  booking_time: string;
  number_of_guests: number;
  status: string;
  special_requests: string | null;
  created_at: string;
}

const Bookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [user, setUser] = useState<any>(null);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchCartCount();
    }
  }, [user]);

  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    setUser(session.user);
  };

  const fetchCartCount = async () => {
    const { data } = await supabase
      .from("cart_items")
      .select("quantity")
      .eq("user_id", user.id);

    if (data) {
      const total = data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    }
  };

  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("user_id", user.id)
      .order("booking_date", { ascending: false });

    if (error) {
      toast.error("Failed to load bookings");
      console.error(error);
    } else {
      setBookings(data || []);
    }
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500",
      confirmed: "bg-green-500",
      cancelled: "bg-red-500",
      completed: "bg-blue-500",
    };
    return colors[status] || "bg-gray-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar cartItemsCount={cartCount} />
        <div className="container mx-auto px-4 pt-24">
          <div className="text-center">Loading bookings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <Navbar cartItemsCount={cartCount} />
      <div className="container mx-auto px-4 pt-24">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">
            Your <span className="bg-gradient-hero bg-clip-text text-transparent">Bookings</span>
          </h1>
          <Button
            onClick={() => navigate("/booking")}
            className="bg-gradient-hero hover:opacity-90"
          >
            New Booking
          </Button>
        </div>

        {bookings.length === 0 ? (
          <Card className="bg-gradient-card shadow-luxury">
            <CardContent className="p-12 text-center">
              <p className="text-xl text-muted-foreground mb-4">No bookings yet</p>
              <p className="text-muted-foreground mb-6">Reserve a table to dine with us!</p>
              <Button
                onClick={() => navigate("/booking")}
                className="bg-gradient-hero hover:opacity-90"
              >
                Book Now
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => (
              <Card key={booking.id} className="bg-gradient-card shadow-luxury">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{booking.guest_name}</CardTitle>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-accent" />
                    <span>{new Date(booking.booking_date).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-accent" />
                    <span>{booking.booking_time}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-accent" />
                    <span>{booking.number_of_guests} guests</span>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                      Phone: {booking.guest_phone}
                    </p>
                    {booking.special_requests && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Note: {booking.special_requests}
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Booked on: {new Date(booking.created_at).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
