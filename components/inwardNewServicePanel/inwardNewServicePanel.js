var serviceParamList = [];
$(document).ready(function(){
    $('#createRequestLineItemsBtn').on('click', function() {
        JSUTIL.startSpinner();
        $('#newRequestLineItemsForm').attr('action', '/lb/create_service_items_json?id=' + currentRequestId);
        JSUTIL.callAJAXFormPost('newRequestLineItemsForm', callbackAfterCreateRequestLineItems);
    });
    $('.serviceSelectInput').on('change', function() {
        if($(this).val() != null && $(this).val() != '') {
            JSUTIL.startSpinner();
            var postUrl = JSUTIL.getUrl('/lb/services/service_parameters?serviceId=' + $(this).val());
            JSUTIL.callAJAXGet(postUrl, getServiceParameterListCallback, null);
        }
    });
    $('#serviceSelectList').on('change', function() {
        if($(this).val() != null && $(this).val() != '') {
            JSUTIL.startSpinner();
            var postUrl = JSUTIL.getUrl('/lb/services/service_testmethods?id=' + $(this).val());
            JSUTIL.callAJAXGet(postUrl, getServiceTestMethodCallback, null);
        }
    });
});
function callbackAfterCreateRequestLineItems(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function getServiceParameterListCallback(objList) {
    serviceParamList = objList;
    $(".parameterSelectList").empty();
    $(".parameterSelectList").append('<option value="">--none--</option>');
    var innerHtml = '';
    $.each(objList, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $(".parameterSelectList").append(innerHtml);
}
function getServiceTestMethodCallback(response) {
    $("#serviceTestMethod").empty();
    $("#serviceTestMethod").append('<option value="">--none--</option>');
    var innerHtml = '';
    $.each(response, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $("#serviceTestMethod").append(innerHtml);
}