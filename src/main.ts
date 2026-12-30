import "./style.css";
import { catalogue } from "./catalogue.ts";
import { estTri, formatPrix, panierVersTexte, texteVersPanier, trierProduits } from "./outils.ts";import { ajouterAuPanier, changerQuantite, codeValide, nombreArticles, quantiteDans, resumeCommande, retirerDuPanier } from "./panier.ts";import type { LignePanier, Produit, Tri } from "./types.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider");
const choixTri = trouver<HTMLSelectElement>("#tri");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCode = trouver<HTMLInputElement>("#code");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");
let codeApplique = "";

let panier: LignePanier[] = texteVersPanier(localStorage.getItem("boutique-panier"), catalogue);
let tri: Tri = "aucun";

function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);
  const stock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Ajouter au panier";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent = reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  article.append(titre, prix, stock, bouton);
  return article;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const filtres = catalogue.filter((p) => {
    const bonneCategorie = categorie === "toutes" || p.categorie === categorie;
    const bonNom = p.nom.toLowerCase().includes(texte);
    return bonneCategorie && bonNom;
  });
  return trierProduits(filtres, tri);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  function creerBouton(texte: string, action: () => void): HTMLButtonElement {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = texte;
    bouton.addEventListener("click", () => {
      action();
      afficherPanier();
    });
    return bouton;
  }

  const moins = creerBouton("-", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
  });
  const plus = creerBouton("+", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
  });
  plus.disabled = ligne.quantite >= ligne.produit.stock;
  const retirer = creerBouton("Retirer", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
  });

  const prixLigne = formatPrix(ligne.produit.prix * ligne.quantite);
  li.append(moins, ` ${ligne.quantite} `, plus, ` ${ligne.produit.nom} : ${prixLigne} `, retirer);
  return li;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
   const resume = resumeCommande(panier, codeApplique);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent = resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
  messageVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  localStorage.setItem("boutique-panier", panierVersTexte(panier));
  localStorage.setItem("boutique-panier", "{pas du json")
  localStorage.setItem("boutique-panier", '[{"id":5,"quantite":99},{"id":4,"quantite":1},{"id":42,"quantite":1}]')
    afficherCatalogue();
}
boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

formPromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  codeApplique = champCode.value;
  messagePromo.textContent = codeValide(codeApplique)
    ? "Code TERANGA10 appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherPanier();
});

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);


afficherPanier();