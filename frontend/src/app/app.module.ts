import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { HttpClientModule } from "@angular/common/http";
import { FormsModule } from "@angular/forms";

import { AppRoutingModule } from "./app-routing.module";
import { AppComponent } from "./app.component";
import { NavbarComponent } from "./components/navbar/navbar.component";
import { HomeComponent } from "./components/home/home.component";
import { AuthComponent } from "./components/auth/auth.component";
import { ProduitListComponent } from "./components/produit-list/produit-list.component";
import { CommandeListComponent } from "./components/commande-list/commande-list.component";
import { LivraisonListComponent } from "./components/livraison-list/livraison-list.component";
import { CartComponent } from "./components/cart/cart.component";
import { CheckoutComponent } from "./components/checkout/checkout.component";
import { AdminComponent } from "./components/admin/admin.component";
import { CommandeTrackingComponent } from "./components/commande-tracking/commande-tracking.component";
import { AdminCommandesComponent } from "./components/admin-commandes/admin-commandes.component";

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    HomeComponent,
    AuthComponent,
    ProduitListComponent,
    CommandeListComponent,
    LivraisonListComponent,
    CartComponent,
    CheckoutComponent,
    AdminComponent,
    CommandeTrackingComponent,
    AdminCommandesComponent,
  ],
  imports: [BrowserModule, HttpClientModule, FormsModule, AppRoutingModule],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
