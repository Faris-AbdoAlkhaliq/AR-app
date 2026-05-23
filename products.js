/**
 * AuraScan AR - Product Database
 * Maps TensorFlow COCO-SSD object classes to premium retail items with images, 3D models, and purchase links.
 */

export const PRODUCTS = {
  chair: [
    {
      id: "chair-1",
      name: "AeroFlow Ergonomic Desk Chair",
      brand: "ErgoForma",
      price: 349.99,
      rating: 4.8,
      reviewsCount: 1240,
      image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=600&q=80",
      modelUrl: "https://modelviewer.dev/shared-assets/models/Astronaut.glb", // Dynamic fallback model
      features: ["3D Lumbar Support", "Breathable Mesh", "4D Armrests", "Aluminum Base"],
      purchaseUrl: "https://www.amazon.com/s?k=ergonomic+office+chair+high+back",
      description: "Engineered for maximum comfort during long working sessions. Features a state-of-the-art self-adjusting lumbar support system, high-tensile mesh backrest, and customizable multi-axis armrests."
    },
    {
      id: "chair-2",
      name: "Nordic Minimalist Oak Chair",
      brand: "Skagerrak",
      price: 189.00,
      rating: 4.6,
      reviewsCount: 84,
      image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=600&q=80",
      features: ["Solid White Oak", "Scraping-Resistant Finish", "Ergonomic Scoop Seat"],
      purchaseUrl: "https://www.ikea.com/us/en/search/?q=wooden%20chair",
      description: "Crafted from sustainable European white oak, this dining or accent chair embodies the clean lines and functionality of classic Scandinavian design."
    }
  ],
  "dining table": [
    {
      id: "table-1",
      name: "Solace Reclaimed Oak Dining Table",
      brand: "Hearth & Timber",
      price: 899.00,
      rating: 4.9,
      reviewsCount: 156,
      image: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=600&q=80",
      features: ["Reclaimed Oak", "Heavy Steel Pedestal Legs", "Seats Up to 8"],
      purchaseUrl: "https://www.ikea.com/us/en/search/?q=dining%20table",
      description: "An elegant blend of industrial design and warm rustic texture. Features a solid 2-inch slab of reclaimed oak paired with powder-coated carbon steel legs."
    }
  ],
  laptop: [
    {
      id: "laptop-1",
      name: "Zenith Pro 14 Studio Book",
      brand: "NexaTech",
      price: 1499.00,
      rating: 4.7,
      reviewsCount: 312,
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80",
      features: ["OLED 120Hz Display", "32GB Unified RAM", "1TB NVMe PCIe 4.0", "Liquid Cooling"],
      purchaseUrl: "https://www.amazon.com/s?k=creators+laptop+oled+rtx",
      description: "Built for visual creators and developers. Combining a vibrant color-accurate OLED touch display with heavy-duty graphics power in an ultra-slim aerospace aluminum shell."
    }
  ],
  "cell phone": [
    {
      id: "phone-1",
      name: "Aero Glass Phone 12X",
      brand: "AeroLabs",
      price: 999.00,
      rating: 4.8,
      reviewsCount: 2450,
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
      features: ["Bezel-less holographic display", "200MP Triple Camera", "Quantum Charge"],
      purchaseUrl: "https://www.amazon.com/s?k=unlocked+smartphone+5g+android",
      description: "The peak of personal mobile tech. Incorporating premium materials, a futuristic seamless glass display, and a cinematic AI camera suite."
    }
  ],
  "potted plant": [
    {
      id: "plant-1",
      name: "Fiddle Leaf Fig Premium Plant",
      brand: "BioFlora",
      price: 64.99,
      rating: 4.5,
      reviewsCount: 389,
      image: "https://images.unsplash.com/photo-1597055181300-e3633a207518?auto=format&fit=crop&w=600&q=80",
      features: ["Live Healthy Monstera/Fig", "Self-Watering Terracotta Pot", "Air Purifier"],
      purchaseUrl: "https://www.amazon.com/s?k=live+fiddle+leaf+fig+plant",
      description: "Add a splash of vibrant jungle aesthetic to your room. Delivered healthy and pre-potted in a premium earthenware vessel with automated drainage control."
    }
  ],
  cup: [
    {
      id: "cup-1",
      name: "Verdant Ceramic Espresso Mug",
      brand: "Clay&Fire",
      price: 18.50,
      rating: 4.7,
      reviewsCount: 520,
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
      features: ["Hand-Thrown Clay", "Reactive Matte Glaze", "Double Wall Insulated"],
      purchaseUrl: "https://www.amazon.com/s?k=handcrafted+ceramic+coffee+mug",
      description: "Individually handcrafted espresso mug with an earthy aesthetic. Features thick insulating walls to keep your beverage hot while remaining cool to touch."
    }
  ],
  bottle: [
    {
      id: "bottle-1",
      name: "HydroLoop Smart Flask 950ml",
      brand: "AeroLabs",
      price: 45.00,
      rating: 4.9,
      reviewsCount: 912,
      image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80",
      features: ["Vacuum Insulated Stainless Steel", "OLED Temperature Cap", "UV Water Purifier"],
      purchaseUrl: "https://www.amazon.com/s?k=insulated+water+bottle+stainless+steel",
      description: "Keep your drinks icy cold for 24 hours or steaming hot for 12. Built-in UV-C light in the cap sterilizes the bottle interior and purifies water at the touch of a button."
    }
  ],
  book: [
    {
      id: "book-1",
      name: "Designing Tomorrow: The Aesthetics of Scale",
      brand: "Arcade Press",
      price: 29.99,
      rating: 4.8,
      reviewsCount: 73,
      image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
      features: ["Hardcover Premium Edition", "Acid-free heavy stock", "Curated graphics portfolio"],
      purchaseUrl: "https://www.amazon.com/s?k=designing+tomorrow+book",
      description: "An elegant visual exploration of cybernetics, structural modularity, and modern architecture. A perfect addition to any design lover's coffee table."
    }
  ]
};

// Generic fallback product when an unmapped item class is found
export const FALLBACK_PRODUCT = {
  id: "generic-item",
  name: "Premium Space-Age Artifact",
  brand: "OmniTech",
  price: 49.99,
  rating: 4.5,
  reviewsCount: 12,
  image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
  features: ["Sci-Fi Design", "Smart Sync Integration", "Universal Power Supply"],
  purchaseUrl: "https://www.amazon.com/s?k=futuristic+home+decor",
  description: "A premium decorative and functional modern product crafted to seamlessly elevate your contemporary living space with state-of-the-art durability."
};

// Helper function to find a product matching a COCO-SSD class label
export function getProductForLabel(label) {
  const normalizedLabel = label.toLowerCase();
  
  if (PRODUCTS[normalizedLabel] && PRODUCTS[normalizedLabel].length > 0) {
    // Return first product by default
    return PRODUCTS[normalizedLabel][0];
  }
  
  // Custom smart mapping for table-like entities
  if (normalizedLabel.includes("table") || normalizedLabel === "desk") {
    return PRODUCTS["dining table"][0];
  }
  
  if (normalizedLabel.includes("chair") || normalizedLabel === "sofa" || normalizedLabel === "couch") {
    return PRODUCTS["chair"][0];
  }
  
  if (normalizedLabel.includes("phone")) {
    return PRODUCTS["cell phone"][0];
  }

  // Fallback
  return {
    ...FALLBACK_PRODUCT,
    name: `Smart Minimalist ${label.charAt(0).toUpperCase() + label.slice(1)}`
  };
}
