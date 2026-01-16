const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");

app.use(cors());
app.use(express.json());

mongoose
  .connect("mongodb://localhost:27017/marketplace_db")
  .then(() => console.log("Connecté à MongoDB (stock_db)"))
  .catch((err) => console.error("Erreur de connexion :", err));

const categoriesSchema = new mongoose.Schema({
  nom: { type: String, required: true },
});

const Categories = mongoose.model("Categories", categoriesSchema);

const productSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  prix: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  categorie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Categories",
    required: true,
  },
});

const Products = mongoose.model("Products", productSchema);

const usersSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  role: {
    type: String,
    enum: ["client", "admin"],
    default: "client",
    required: true,
  },
});

const Users = mongoose.model("Users", usersSchema);

const reviewsSchema = new mongoose.Schema({
  commentaire: { type: String, required: true },
  note: { type: Number, required: true, min: 1, max: 5 },
  produit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Products",
    required: true,
  },
  auteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
  },
});

const Reviews = mongoose.model("Reviews", reviewsSchema);

app.get("/api/products", async (req, res) => {
  const AllProduits = await Products.find().populate("categories", "nom");
  res.json(AllProduits);
});

app.post("/api/products", async (req, res) => {
  try {
    const products = new Products(req.body);
    await Products.save();
    res.status(201).json(products);
  } catch (err) {
    res.status(400).json({ error: "Email déjà utilisé" });
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    if (reviews < 1 || reviews > 5) {
      return res
        .status(400)
        .json({ message: "La note doit etre entre 1 et 5" });
    }
    const reviews = new Reviews(req, body);
    await Reviews.save();
    res.statuts(201).json(reviews);
  } catch (err) {
    res.status(400).json({ error: "Erreur" });
  }
});

app.get("/api/reviews", async (req, res) => {
  const reviews = await Review.find()
    .populate("auteur", "username") // Récupère juste le nom de l'auteur
    .populate({
      path: "produit",
      populate: { path: "categorie" }, // Récupère la catégorie à l'intérieur du produit
    });
  res.json(reviews);
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await Users.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/users", async (req, res) => {
  try {
    const { username, email, role } = req.body;

    // Vérifier que le rôle est valide
    if (role && !["client", "admin"].includes(role)) {
      return res
        .status(400)
        .json({ message: "Le rôle doit être 'client' ou 'admin'" });
    }

    const user = new Users({ username, email, role: role || "client" });
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Username ou email déjà utilisé" });
    }
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await Users.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/reviews/:porductId", async (req, res) => {
  try {
    const products = await Products.findById(req, params, id);
  } catch (err) {}
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const product = await Products.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }

    // Supprimer tous les avis associés au produit
    await Reviews.deleteMany({ produit: req.params.id });

    // Supprimer le produit
    await Products.findByIdAndDelete(req.params.id);

    res.json({ message: "Produit et avis associés supprimés avec succès" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
