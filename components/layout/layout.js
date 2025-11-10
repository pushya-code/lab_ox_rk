var LAYOUTdependentPicklistMap = [];
LAYOUT = {
    dependentPicklistMap: [],
    dependentPicklistMasters: [],
    build: function (fieldList) {
        $.each(currentParameterItemList, function (i, val) {
            if (val.formula.indexOf(fieldUniqueName) >= 0) {
                if(val.numberOfReadings && val.numberOfReadings > 1) {
                    recalculateFormulaMultiple(val.formula, val.uniqueName, val.testResult, index);
                } else {
                    recalculateFormula(val.formula, val.uniqueName, val.testResult);
                }
                $.each(currentParameterItemList, function (j, val2) {
                    if (val2.formula.indexOf(val.uniqueName) >= 0) { //&& ((val.numberOfReadings && val.numberOfReadings === 1) || !val.numberOfReadings)) {
                        recalculateFormula(val2.formula, val2.uniqueName, val2.testResult);
                    }
                });
            }
        });
    },
    buildDependentPicklistMap: function (layoutField) {
        var select2Options = layoutField.values.split(';');
        var layoutMarkup = '<option value="">--select--</option>';
        if (select2Options) {
            $.each(select2Options, function (o, option) {
                if (option) {
                    if (option.indexOf(')*(') >= 0) {
                        var picklistDependency = option.split(')*(');
                        if (picklistDependency[1] + ':' + picklistDependency[2] in LAYOUT.dependentPicklistMap) {
                            var dependentValArray = LAYOUT.dependentPicklistMap[picklistDependency[1] + ':' + picklistDependency[2]];
                            dependentValArray.push(layoutField.name + ':' + picklistDependency[0]);
                            LAYOUT.dependentPicklistMap[picklistDependency[1] + ':' + picklistDependency[2]] = dependentValArray;
                        } else {
                            LAYOUT.dependentPicklistMap[picklistDependency[1] + ':' + picklistDependency[2]] = [];
                            LAYOUT.dependentPicklistMap[picklistDependency[1] + ':' + picklistDependency[2]].push(layoutField.name + ':' + picklistDependency[0]);
                        }
                        if (!LAYOUT.dependentPicklistMasters.includes(picklistDependency[1])) {
                            LAYOUT.dependentPicklistMasters.push(picklistDependency[1]);
                        }
                    } else {
                        layoutMarkup += '<option>' + option + '</option>';
                    }
                }
            });
        }
        return layoutMarkup;
    },
    buildLayout: function (layoutFields, type, layoutClass, layoutFormId) {
        var layoutMarkup = '';
        if(type === 'form'){
            $(`#${layoutFormId} .layoutRenderer_element`).remove();
        }
        try {
            $.each(layoutFields, function (i, val) {
                if (!val.label) {
                    val.label = '';
                }
                if(type === 'form'){
                    layoutMarkup += '<div class="col-sm-6 layoutRenderer_element"><div class="form-group"><label>' + val.label + '</label>';
                }else if(type === 'table'){
                    layoutMarkup += '<td>';
                }
                var isRequired = val.required ? 'required' : '';
    
                if (!val.type || (val.type && val.type.indexOf('Text') >= 0)) {
                    layoutMarkup += '<input class="form-control ' + layoutClass + '" name="' + val.name + '" ' + isRequired + '>';
                } else if (val.type && val.type.indexOf('Number') >= 0) {
                    layoutMarkup += '<input type="number" class="form-control ' + layoutClass + '" name="' + val.name + '" ' + isRequired + '>';
                } else if (val.type && val.type.indexOf('Date') >= 0 && val.type.indexOf('DateTime') < 0 && val.type.indexOf('DateFromToday') < 0 && val.type.indexOf('DateTillToday') < 0) {
                    layoutMarkup += '<input class="form-control datepicker ' + layoutClass + '" name="' + val.name + '" ' + isRequired + ' autocomplete="false">';
                } else if (val.type && val.type.indexOf('DateFromToday') >= 0) {
                    layoutMarkup += '<input onkeydown="return false" class="form-control datepickerCompliance ' + layoutClass + '" name="' + val.name + '" ' + isRequired + ' autocomplete="false">';
                } else if (val.type && val.type.indexOf('DateTillToday') >= 0) {
                    layoutMarkup += '<input onkeydown="return false" class="form-control datepickerCompliance2 ' + layoutClass + '" name="' + val.name + '" ' + isRequired + ' autocomplete="false">';
                } else if (val.type && val.type.indexOf('DateTime') >= 0) {
                    layoutMarkup += '<input class="form-control datetimepicker ' + layoutClass + '" name="' + val.name + '" ' + isRequired + ' autocomplete="false">';
                } else if (val.type && val.type.indexOf('Picklist') >= 0) {
                    layoutMarkup += '<select class="select2 form-control ' + layoutClass + '" name="' + val.name + '">';
                    if (val.name === 'SampleUnit') {
                        if (uomList) {
                            layoutMarkup += '<option value="">--none--</option>';
                            $.each(uomList, function (o, option) {
                                layoutMarkup += '<option>' + option.name + '</option>';
                            });
                        }
                    } else {
                        layoutMarkup += LAYOUT.populatePicklistValues(layoutFields, val, layoutClass);
                    }
                    layoutMarkup += '</select>';
                }
                if(type === 'form'){
                    layoutMarkup += '</div></div>'
                }else if(type === 'table'){
                    layoutMarkup += '</td>';
                }
            });
        } catch(e) { console.info(e); }
        return layoutMarkup;
    },
    populatePicklistValues: function (layoutFields, layout, layoutClass) {
        try {
            var layoutMarkup = '';
            if (layout.values) {
                layoutMarkup += LAYOUT.buildDependentPicklistMap(layout);
            }
            $.each(layoutFields, function (i, val) {
                if (val.values) {
                    if (LAYOUT.dependentPicklistMasters.includes(val.name)) {
                        $('.' + layoutClass + '[name="' + val.name + '"]').addClass('dependentPicklistMaster');
                    }
                }
            });
            $('.select2').select2();
            $('.dependentPicklistMaster').off('change').on('change', function () {
                var currentTrElement = $(this).closest('tr'); 
                var picklistVal = $(this).val(); 
                var picklistField = $(this).attr('name'); 
                var dependentFieldArray = LAYOUT.dependentPicklistMap[picklistField + ':' + picklistVal];
                if (dependentFieldArray) {
                    var dependentFieldName = dependentFieldArray[0].split(':')[0]; 
                    currentTrElement.find('.' + layoutClass + '[name="' + dependentFieldName + '"]').empty();
                    currentTrElement.find('.' + layoutClass + '[name="' + dependentFieldName + '"]').append('<option value="">--select--</option>');
                    $.each(dependentFieldArray, function (i, val) {
                        var dependentVal = val.split(':')[1];
                        currentTrElement.find('.' + layoutClass + '[name="' + dependentFieldName + '"]').append('<option>' + dependentVal + '</option>');
                    });
                    $('.select2').select2();
                }
            });
            return layoutMarkup;
        } catch (e) {
            console.debug(e); 
            return ''; 
        }
    }
}