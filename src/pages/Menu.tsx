import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MenuCard } from "@/components/MenuCard";
import { Navbar } from "@/components/Navbar";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import butterChicken from "@/assets/butter-chicken.jpg";
import paneerTikka from "@/assets/paneer-tikka.jpg";
import biryani from "@/assets/biryani.jpg";
import naan from "@/assets/naan.jpg";
import gulabJamun from "@/assets/gulab-jamun.jpg";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image_url: string | null;
  is_vegetarian: boolean;
}

const Menu = () => {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenuItems();
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchCartCount();
    }
  }, [user]);

  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    setUser(session?.user ?? null);
  };

  const fetchMenuItems = async () => {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("is_available", true)
      .order("category");

    if (error) {
      toast.error("Failed to load menu items");
      console.error(error);
    } else {
      setMenuItems(data || []);
    }
    setLoading(false);
  };

  const fetchCartCount = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("cart_items")
      .select("quantity")
      .eq("user_id", user.id);

    if (!error && data) {
      const total = data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    }
  };

  const handleAddToCart = async (menuItemId: string, quantity: number) => {
    if (!user) {
      toast.error("Please sign in to add items to cart");
      navigate("/auth");
      return;
    }

    const { data: existing, error: fetchError } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", user.id)
      .eq("menu_item_id", menuItemId)
      .maybeSingle();

    if (fetchError) {
      toast.error("Failed to add to cart");
      return;
    }

    if (existing) {
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + quantity })
        .eq("id", existing.id);

      if (error) {
        toast.error("Failed to update cart");
        return;
      }
    } else {
      const { error } = await supabase.from("cart_items").insert({
        user_id: user.id,
        menu_item_id: menuItemId,
        quantity,
      });

      if (error) {
        toast.error("Failed to add to cart");
        return;
      }
    }

    toast.success("Added to cart!");
    fetchCartCount();
  };

  const categories = [
    { value: "all", label: "All Items" },
    { value: "appetizers", label: "Appetizers" },
    { value: "main_course", label: "Main Course" },
    { value: "rice", label: "Rice" },
    { value: "breads", label: "Breads" },
    { value: "desserts", label: "Desserts" },
    { value: "beverages", label: "Beverages" },
  ];

  const getImageForItem = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("butter chicken")) return butterChicken;
    if (lowerName.includes("paneer tikka")) return paneerTikka;
    if (lowerName.includes("biryani")) return biryani;
    if (lowerName.includes("naan")) return naan;
    if (lowerName.includes("gulab")) return gulabJamun;
    return undefined;
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar cartItemsCount={cartCount} />
        <div className="container mx-auto px-4 pt-24">
          <div className="text-center">Loading menu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <Navbar cartItemsCount={cartCount} />
      <div className="container mx-auto px-4 pt-24">
        <h1 className="text-4xl font-bold text-center mb-8">
          Our <span className="bg-gradient-hero bg-clip-text text-transparent">Menu</span>
        </h1>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 mb-8">
            {categories.map((cat) => (
              <TabsTrigger key={cat.value} value={cat.value}>
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((cat) => (
            <TabsContent key={cat.value} value={cat.value}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems
                  .filter((item) => cat.value === "all" || item.category === cat.value)
                  .map((item) => (
                    <MenuCard
                      key={item.id}
                      id={item.id}
                      name={item.name}
                      description={item.description || ""}
                      price={parseFloat(item.price.toString())}
                      imageUrl={getImageForItem(item.name)}
                      isVegetarian={item.is_vegetarian}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
};

export default Menu;
