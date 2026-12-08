package controller

import (
	"maps"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/setting/ratio_setting"

	"github.com/gin-gonic/gin"
)

func filterPricingByUsableGroups(pricing []model.Pricing, usableGroup map[string]string) []model.Pricing {
	if len(pricing) == 0 {
		return pricing
	}
	if len(usableGroup) == 0 {
		return []model.Pricing{}
	}

	filtered := make([]model.Pricing, 0, len(pricing))
	for _, item := range pricing {
		if common.StringsContains(item.EnableGroup, "all") {
			filtered = append(filtered, item)
			continue
		}
		for _, group := range item.EnableGroup {
			if _, ok := usableGroup[group]; ok {
				filtered = append(filtered, item)
				break
			}
		}
	}
	return filtered
}

// applyCustomerDiscounts overlays per-request supplier rates:
// user-group override / account flat / hand-filled customer discount / Default.
func applyCustomerDiscounts(pricing []model.Pricing, userId int) []model.Pricing {
	if len(pricing) == 0 {
		return pricing
	}
	out := make([]model.Pricing, len(pricing))
	copy(out, pricing)
	for i := range out {
		out[i].ModelGroups = nil
		if len(out[i].Suppliers) == 0 {
			continue
		}
		suppliers := make([]model.PricingSupplier, 0, len(out[i].Suppliers))
		for _, supplier := range out[i].Suppliers {
			rate := model.ResolveChannelDefaultDiscount(out[i].ModelName, supplier.ChannelId)
			if userId > 0 {
				resolved, ok, err := model.ResolveModelDiscountRate(
					userId, out[i].ModelName, supplier.ChannelId,
				)
				if err == nil && ok {
					rate = resolved
				} else if err == nil && !ok {
					continue
				}
			}
			supplier.CustomerDiscount = rate
			suppliers = append(suppliers, supplier)
		}
		out[i].Suppliers = suppliers
	}
	return out
}

func GetPricing(c *gin.Context) {
	pricing := model.GetPricing()
	userId, exists := c.Get("id")
	usableGroup := map[string]string{}
	groupRatio := map[string]float64{}
	maps.Copy(groupRatio, ratio_setting.GetGroupRatioCopy())
	var group string
	uid := 0
	if exists {
		uid = userId.(int)
		user, err := model.GetUserCache(uid)
		if err == nil {
			group = user.Group
			for g := range groupRatio {
				ratio, ok := ratio_setting.GetGroupGroupRatio(group, g)
				if ok {
					groupRatio[g] = ratio
				}
			}
		}
	}

	usableGroup = service.GetUserUsableGroups(group)
	pricing = filterPricingByUsableGroups(pricing, usableGroup)
	pricing = applyCustomerDiscounts(pricing, uid)
	// check groupRatio contains usableGroup
	for group := range ratio_setting.GetGroupRatioCopy() {
		if _, ok := usableGroup[group]; !ok {
			delete(groupRatio, group)
		}
	}

	c.JSON(200, gin.H{
		"success":            true,
		"data":               pricing,
		"vendors":            model.GetVendors(),
		"group_ratio":        groupRatio,
		"usable_group":       usableGroup,
		"supported_endpoint": model.GetSupportedEndpointMap(),
		"auto_groups":        service.GetUserAutoGroup(group),
		"pricing_version":    "a42d372ccf0b5dd13ecf71203521f9d2",
	})
}

func ResetModelRatio(c *gin.Context) {
	defaultStr := ratio_setting.DefaultModelRatio2JSONString()
	err := model.UpdateOption("ModelRatio", defaultStr)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	err = ratio_setting.UpdateModelRatioByJSONString(defaultStr)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccessT(c, "Model ratios reset", nil)
}
