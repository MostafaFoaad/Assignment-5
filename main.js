const mysql2=require('mysql2');
const express=require('express');
const app=express();
const port=3000;
const db=mysql2.createConnection({
    host:'127.0.0.1',
    port:'3306',
    user:'root',
    password:'',
    database:'RetailStore'
});

db.connect((error)=>{
    if(error){
        console.log("Fail to connect on DB")
    }
    else{
        console.log('DB connected')
    }
});
 //1
app.post('/createDataBase', (req, res) => {
  const createDatabase = `CREATE DATABASE IF NOT EXISTS RetailStore`;

  db.execute(createDatabase, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('Database created successfully');
    return res.status(200).json({message:'Database created successfully'});
  });
});

//1
app.post('/createSuppliers', (req, res) => {
  const createSupplierTable = `
    CREATE TABLE IF NOT EXISTS Suppliers (
      SupplierID INT AUTO_INCREMENT PRIMARY KEY,
      SupplierName TEXT,
      ContactNumber TEXT
    );
  `;

  db.execute(createSupplierTable, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('Suppliers table created successfully');
    return res.status(200).json({message:'The suppliers table created successfully'});
  });
});
//1
app.post('/createProducts', (req, res) => {
  const createProductTable = `
    CREATE TABLE IF NOT EXISTS Products (
      ProductID INT AUTO_INCREMENT PRIMARY KEY,
      ProductName TEXT NOT NULL,
      Price DECIMAL(10,2),
      StockQuantity INT,
      SupplierID INT,
      FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
    );
  `;

  db.execute(createProductTable, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('Products table created successfully');
    return res.status(200).json({message:'The products table created successfully'});
  });
});

//1
app.post('/createSales', (req, res) => {
  const createSalesTable = `
    CREATE TABLE IF NOT EXISTS Sales (
      SaleID INT AUTO_INCREMENT PRIMARY KEY,
      ProductID INT,
      QuantitySold INT,
      SaleDate DATE,
      FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
    );
  `;

  db.execute(createSalesTable, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('Sales table created successfully');
    return res.status(200).json({message:'The sales table created successfully'});
  });
});
//2
app.post('/addCategoryColumn', (req, res) => {
  const addCategoryColumn = `
    ALTER TABLE Products ADD COLUMN IF NOT EXISTS Category VARCHAR(50);
  `;

  db.execute(addCategoryColumn, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('The category column added to Products table');
    return res.status(200).json({message:'The category column added successfully'});
  });
});
//3
app.post('/removeCategoryColumn', (req, res) => {
  const removeCategoryColumn = `
    ALTER TABLE Products DROP COLUMN IF EXISTS Category;
  `;

  db.execute(removeCategoryColumn, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('The category column removed from Products table');
    return res.status(200).json({message:'The category column removed successfully'});
  });
});
//4
app.post('/modifyContactNumber', (req, res) => {
  const changeContactNumberType = `
    ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15);
  `;

  db.execute(changeContactNumberType, [], (err) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }
    console.log('The contactNumber column in Suppliers changed to VARCHAR(15)');
    return res.status(200).json({message:'The contactNumber column modified successfully'});
  });
}); 
//5
/* app.post('/addNotNullProductName', (req, res) => {
  const addNotNullQuery = `
    ALTER TABLE Products MODIFY COLUMN ProductName TEXT NOT NULL;
  `;

  db.execute(addNotNullQuery, [], (err) => {
    if (err) {
      return res.status(500).json({ message: 'Error adding NOT NULL constraint to ProductName' });
    }

    return res.status(200).json({
      message: 'NOT NULL constraint added to ProductName successfully'
    });
  });
});
 */
//6 a)
app.post('/insertSupplier', (req, res) => {
  const insertSupplier = `
    INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?);`;

  db.execute(
    insertSupplier,
    ['FreshFoods', '01001234567'],
    (err, result) => {
      if (err) {
        return res.status(500).json({message:'Error'});
      }

      return res.status(200).json({message:`The supplier inserted with ID ${result.insertId}`});
    }
  );
});
//6 b)
app.post('/insertProducts', (req, res) => {

  const getSupplierId = 
  `SELECT SupplierID FROM Suppliers WHERE SupplierName = ?; `;

  db.execute(getSupplierId, ['FreshFoods'], (err, rows) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }

    if (rows.length === 0) {
      return res.status(404).json({message:'Supplier not found'});
    }

    const supplierId = rows[0].SupplierID;

    const insertProducts = `
      INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?);`;

    db.execute(
      insertProducts,
      [
        'Milk', 15.00, 50, supplierId,
        'Bread', 10.00, 30, supplierId,
        'Eggs', 20.00, 40, supplierId
      ],
      (err) => {
        if (err) {
          return res.status(500).json({message:'Error'});
        }

        return res.status(200).json({message:'Milk, Bread, and Eggs inserted successfully'});
      }
    );
  });
});

//6 c)
app.post('/insertSale', (req, res) => {

  const getProductId = `
    SELECT ProductID FROM Products WHERE ProductName = ?;
  `;

  db.execute(getProductId, ['Milk'], (err, rows) => {
    if (err) {
      return res.status(500).json({message:'Error'});
    }

    if (rows.length === 0) {
      return res.status(404).json({message:'Product not found'});
    }

    const productId = rows[0].ProductID;

    const insertSale = `
      INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?);
    `;

    db.execute(
      insertSale,
      [productId, 2, '2025-05-20'],
      (err) => {
        if (err) {
          return res.status(500).json({message:'Error'});
        }

        return res.status(200).json({message:'Sale inserted successfully'});
      }
    );
  });
});
//7
app.patch('/updateBreadPrice', (req, res) => {
  const updateBreadPrice = 
  `
    UPDATE Products SET Price = ? WHERE ProductName = ?;
  `;

  db.execute(
    updateBreadPrice,
    [25.00, 'Bread'],
    (err, result) => {
      if (err) {
        return res.status(500).json({message:'Error'});
      }

      if (result.affectedRows === 0) {
        return res.json({message:'No product named Bread found'});
      }

      return res.status(200).json({message:'Bread price updated to 25.00'});
    }
  );
});

//8
app.delete('/deleteEggs', (req, res) => {
  const deleteEggsQuery = `
    DELETE FROM Products WHERE ProductName = ?;
  `;

  db.execute(deleteEggsQuery, ['Eggs'], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product Eggs not found' });
    }

    return res.status(200).json({ message: 'Product Eggs deleted successfully' });
  });
});
//9
app.get('/totalSalesPerProduct', (req, res) => {
  const totalSalesQuery = `
    SELECT P.ProductID, P.ProductName, COALESCE(SUM(S.QuantitySold), 0) AS TotalSold FROM Products P
    LEFT JOIN Sales S ON P.ProductID = S.ProductID
    GROUP BY P.ProductID, P.ProductName;
  `;

  db.execute(totalSalesQuery, [], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error' });
    }

    return res.status(200).json({
      message: 'Total quantity sold for each product',
      data: result
    });
  });
});

//10
app.get('/productHighestStock', (req, res) => {
  const productHighestStock = `
    SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1;
  `;

  db.execute(productHighestStock, [], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'No products found' });
    }

    return res.status(200).json({
      message: 'Product with the highest stock',
      data: result
    });
  });
});


//11
app.get('/suppliersNameStartingWithF', (req, res) => {
  const suppliersNameStartingWithF = `
    SELECT * FROM Suppliers WHERE SupplierName LIKE ?;
  `;

  db.execute(suppliersNameStartingWithF, ['F%'], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'No suppliers found starting with F' });
    }

    return res.status(200).json({
      message: 'Suppliers starting with F',
      data: results
    });
  });
});
//12
app.get('/unsoldProducts', (req, res) => {
  const unsoldProductsquery = `
    SELECT * FROM Products P LEFT JOIN Sales S ON P.ProductID = S.ProductID WHERE S.ProductID IS NULL;
  `;

  db.execute(unsoldProductsquery, [], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'All products have been sold at least once' });
    }

    return res.status(200).json({
      message: 'Products that have never been sold',
      data: results
    });
  });
});
//13
app.get('/salesWithProduct', (req, res) => {
  const salesWithProduct = `
    SELECT P.ProductName, S.QuantitySold, S.SaleDate FROM Sales S JOIN Products P ON S.ProductID = P.ProductID;
  `;

  db.execute(salesWithProduct, [], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'No sales found' });
    }

    return res.status(200).json({
      message: 'All sales with product name and sale date',
      data: result
    });
  });
});
//14
app.post('/createStoreManager', (req, res) => {
  const createStoreManagerQuery = `
    CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'manager123';
  `;
  const grantPermissionsQuery = `
      GRANT SELECT, INSERT, UPDATE ON RetailStore.* TO 'store_manager'@'localhost';
    `;

  db.execute(createStoreManagerQuery, (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: err.sqlMessage });
    }
    else{ 
    db.execute(grantPermissionsQuery, (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: err.sqlMessage });
      }
      return res.status(200).json({
        message: 'User store_manager created and granted SELECT, INSERT, UPDATE on RetailStore'
      });
    });
  }
  });
});


//15
app.post('/revokeStoreManagerUpdate', (req, res) => {
  const revokeStoreManagerUpdate = `
    REVOKE UPDATE ON RetailStore.* FROM 'store_manager'@'localhost';
  `;

  db.execute(revokeStoreManagerUpdate, [], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Error' });
    }

    return res.status(200).json({
      message: 'UPDATE permission revoked from store_manager'
    });
  });
});
//16
app.post('/grantStoreManagerDeleteOnSales', (req, res) => {
  const grantDeleteQuery = `
    GRANT DELETE ON RetailStore.Sales TO 'store_manager'@'localhost';
  `;

  db.execute(grantDeleteQuery, [], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Error' });
    }

    return res.status(200).json({
      message: 'DELETE permission granted to store_manager on Sales table'
    });
  });
});

app.listen(port,()=>console.log(`App is running on port ${port}`))