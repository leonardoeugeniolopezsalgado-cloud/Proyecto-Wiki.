<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8"/>
<xsl:template match="/catalogo"><html><head><meta charset="UTF-8"/><title>Catálogo</title></head><body><h1>Catálogo</h1><table border="1"><tr><th>Nombre</th><th>Categoría</th><th>Año</th></tr>
<xsl:for-each select="registro"><xsl:sort select="nombre"/><tr><td><xsl:value-of select="nombre"/></td><td><xsl:value-of select="categoria"/></td><td><xsl:value-of select="anio"/></td></tr></xsl:for-each>
</table></body></html></xsl:template></xsl:stylesheet>
